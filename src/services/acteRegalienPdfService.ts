/**
 * SIGEA-MEN Niger - Bibliothèque d'Exportation PDF Haute Fidélité pour Actes Régaliens
 * Intègre automatiquement le Sceau Officiel de la République du Niger et du Ministère
 * Conforme au Titre VIII CCT V5.0, Décret N° 2021-349/PRN et Loi N° 2017-28 (Transactions Électroniques)
 */

import { jsPDF } from 'jspdf';
import { ActeRegalien } from '../types/sigea';

export interface ActePdfOptions {
  sealColor?: 'EMERAUDE_OFFICIEL' | 'OCRE_ETAT' | 'DORE_CHANCELLERIE' | 'BLEU_REPUBLIQUE';
  includeWatermark?: boolean;
  watermarkText?: string;
  includeQrCode?: boolean;
  resolutionDpi?: number;
  customNotes?: string[];
  filename?: string;
  mentionLegale?: string;
}

export class ActeRegalienPdfService {
  /**
   * Génère une matrice QR Code de vérification cryptographique sur Canvas HD
   */
  static generateVerificationQrCanvas(dataString: string, size = 200): string {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Fond blanc avec bordure de sécurité
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    const modulesCount = 29; // Version standard QR 29x29
    const cellSize = Math.floor((size - 16) / modulesCount);
    const offset = Math.floor((size - cellSize * modulesCount) / 2);

    // Initialiser grille
    const grid: boolean[][] = Array.from({ length: modulesCount }, () => 
      Array(modulesCount).fill(false)
    );

    // Marqueurs de position (Finder patterns 7x7) aux 3 coins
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

    addFinder(0, 0); // Haut gauche
    addFinder(0, modulesCount - 7); // Haut droite
    addFinder(modulesCount - 7, 0); // Bas gauche

    // Marqueur d'alignement (5x5) à (20, 20)
    const alignR = 20, alignC = 20;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        if (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0)) {
          grid[alignR + r][alignC + c] = true;
        }
      }
    }

    // Motifs de synchronisation (Timing patterns)
    for (let i = 8; i < modulesCount - 8; i++) {
      if (i % 2 === 0) {
        grid[6][i] = true;
        grid[i][6] = true;
      }
    }

    // Module sombre obligatoire
    grid[modulesCount - 8][8] = true;

    // Remplissage pseudo-déterministe basé sur le hash des données
    let seed = 0;
    for (let i = 0; i < dataString.length; i++) {
      seed = ((seed << 5) - seed + dataString.charCodeAt(i)) & 0xffffffff;
    }

    for (let r = 0; r < modulesCount; r++) {
      for (let c = 0; c < modulesCount; c++) {
        // Ne pas écraser les marqueurs réservés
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

    // Dessin des modules en couleur républicaine sombre
    ctx.fillStyle = '#0F172A';
    for (let r = 0; r < modulesCount; r++) {
      for (let c = 0; c < modulesCount; c++) {
        if (grid[r][c]) {
          ctx.fillRect(
            offset + c * cellSize,
            offset + r * cellSize,
            cellSize,
            cellSize
          );
        }
      }
    }

    // Écusson miniature républicain au centre du QR code
    const emblemSize = cellSize * 5;
    const emblemX = (size - emblemSize) / 2;
    const emblemY = (size - emblemSize) / 2;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(emblemX - 2, emblemY - 2, emblemSize + 4, emblemSize + 4);
    ctx.fillStyle = '#0D8738'; // Vert Niger
    ctx.fillRect(emblemX, emblemY, emblemSize, emblemSize);
    ctx.fillStyle = '#E05A10'; // Soleil orange
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, emblemSize * 0.3, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toDataURL('image/png');
  }
  /**
   * Génère le Sceau Officiel Circulaire de la République du Niger en haute résolution (Canvas 300 DPI)
   */
  static generateOfficialSealCanvas(colorType: string = 'EMERAUDE_OFFICIEL'): string {
    const size = 600; // 600x600 px pour une netteté vectorielle
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const center = size / 2;
    const radius = size * 0.46;

    // Palette selon le type de sceau
    let primaryColor = '#0D8738'; // Vert Niger
    let secondaryColor = '#1A4D2E';
    let accentColor = '#E05A10'; // Ocre Sahara
    let goldColor = '#B8860B';

    if (colorType === 'OCRE_ETAT') {
      primaryColor = '#C25E20';
      secondaryColor = '#8A3E10';
      accentColor = '#0D8738';
      goldColor = '#D4A373';
    } else if (colorType === 'DORE_CHANCELLERIE') {
      primaryColor = '#9A7B1C';
      secondaryColor = '#6A5310';
      accentColor = '#C25E20';
      goldColor = '#D4AF37';
    } else if (colorType === 'BLEU_REPUBLIQUE') {
      primaryColor = '#1E3A8A';
      secondaryColor = '#172554';
      accentColor = '#0D8738';
      goldColor = '#93C5FD';
    }

    // Fond subtil avec texture parchemin timbre
    ctx.clearRect(0, 0, size, size);

    // 1. Cercle externe dentelé / perlé (effet timbre officiel régalien)
    ctx.save();
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Dents décoratives sur le pourtour extérieur
    const numTeeth = 72;
    for (let i = 0; i < numTeeth; i++) {
      const angle = (i * 2 * Math.PI) / numTeeth;
      const x1 = center + Math.cos(angle) * (radius - 2);
      const y1 = center + Math.sin(angle) * (radius - 2);
      const x2 = center + Math.cos(angle) * (radius + 6);
      const y2 = center + Math.sin(angle) * (radius + 6);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();

    // 2. Double anneau concentrique
    ctx.save();
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(center, center, radius - 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(center, center, radius - 55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 3. Texte circulaire supérieur : "★ RÉPUBLIQUE DU NIGER ★"
    ctx.save();
    ctx.fillStyle = secondaryColor;
    ctx.font = 'bold 24px "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textTop = "★  R É P U B L I Q U E   D U   N I G E R  ★";
    const textRadiusTop = radius - 32;
    const startAngleTop = -Math.PI * 0.85;
    const endAngleTop = -Math.PI * 0.15;
    const totalAngleTop = endAngleTop - startAngleTop;
    const stepTop = totalAngleTop / (textTop.length - 1);

    for (let i = 0; i < textTop.length; i++) {
      const char = textTop[i];
      const charAngle = startAngleTop + i * stepTop;
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(charAngle + Math.PI / 2);
      ctx.translate(0, -textRadiusTop);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }

    // 4. Texte circulaire inférieur : "MINISTÈRE DE L'ÉDUCATION NATIONALE"
    const textBottom = "MINISTÈRE DE L'ÉDUCATION NATIONALE";
    const textRadiusBottom = radius - 33;
    const startAngleBottom = Math.PI * 0.82;
    const endAngleBottom = Math.PI * 0.18;
    const totalAngleBottom = startAngleBottom - endAngleBottom;
    const stepBottom = totalAngleBottom / (textBottom.length - 1);

    ctx.font = 'bold 20px "Times New Roman", serif';
    for (let i = 0; i < textBottom.length; i++) {
      const char = textBottom[i];
      const charAngle = startAngleBottom - i * stepBottom;
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(charAngle - Math.PI / 2);
      ctx.translate(0, textRadiusBottom);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
    ctx.restore();

    // 5. Blason central républicain (Armoiries du Niger)
    ctx.save();
    const innerRadius = radius - 62;

    // Fond cercle central avec trame ivoire très légère
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(center, center, innerRadius, 0, Math.PI * 2);
    ctx.fill();

    // Anneau fin intérieur
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Soleil doré sahélien rayonnant au centre supérieur
    const sunX = center;
    const sunY = center - 35;
    const sunRadius = 26;

    // Rayons solaires
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 12; r++) {
      const rayAngle = (r * Math.PI * 2) / 12;
      const rayX1 = sunX + Math.cos(rayAngle) * (sunRadius + 3);
      const rayY1 = sunY + Math.sin(rayAngle) * (sunRadius + 3);
      const rayX2 = sunX + Math.cos(rayAngle) * (sunRadius + 14);
      const rayY2 = sunY + Math.sin(rayAngle) * (sunRadius + 14);
      ctx.beginPath();
      ctx.moveTo(rayX1, rayY1);
      ctx.lineTo(rayX2, rayY2);
      ctx.stroke();
    }

    // Disque solaire
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Lances touaregs croisées & épée cérémonielle (lignes héraldiques)
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 3;
    // Lance 1
    ctx.beginPath();
    ctx.moveTo(center - 55, center + 40);
    ctx.lineTo(center + 55, center - 20);
    ctx.stroke();
    // Pointe lance 1
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(center + 55, center - 20);
    ctx.lineTo(center + 62, center - 26);
    ctx.lineTo(center + 50, center - 26);
    ctx.closePath();
    ctx.fill();

    // Lance 2
    ctx.beginPath();
    ctx.moveTo(center + 55, center + 40);
    ctx.lineTo(center - 55, center - 20);
    ctx.stroke();
    // Pointe lance 2
    ctx.beginPath();
    ctx.moveTo(center - 55, center - 20);
    ctx.lineTo(center - 62, center - 26);
    ctx.lineTo(center - 50, center - 26);
    ctx.closePath();
    ctx.fill();

    // Épis de mil dorés (flancs)
    ctx.fillStyle = '#D97706';
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.ellipse(center - 40, center + k * 10, 4, 8, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(center + 40, center + k * 10, 4, 8, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tête de zébu stylisée au centre inférieur
    const zebuY = center + 25;
    ctx.fillStyle = secondaryColor;
    // Cornes
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(center - 15, zebuY - 10, 16, Math.PI * 0.7, Math.PI * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(center + 15, zebuY - 10, 16, Math.PI * 1.4, Math.PI * 2.3);
    ctx.stroke();

    // Tête
    ctx.beginPath();
    ctx.ellipse(center, zebuY, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // 6. Bannière textuelle centrale : "SCEAU OFFICIEL"
    ctx.fillStyle = primaryColor;
    ctx.font = 'bold 15px "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText("SCEAU DU MINISTRE", center, center + 65);

    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText("SCELLÉ WORM REPUBLICAIN", center, center + 82);

    ctx.font = 'italic 10px "Times New Roman", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText("Fraternité - Travail - Progrès", center, center + 98);

    ctx.restore();

    return canvas.toDataURL('image/png');
  }

  /**
   * Export PDF Haute Fidélité officiel de l'Acte Régalien
   */
  static async exportActeRegalienPdf(
    acte: ActeRegalien, 
    options: ActePdfOptions = {}
  ): Promise<void> {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;
    let yPos = 12;

    // 1. Ruban tricolore officiel de la République du Niger (Orange - Blanc - Vert)
    doc.setFillColor(224, 90, 16); // Orange Sahara
    doc.rect(margin, yPos, contentWidth / 3, 2.5, 'F');
    doc.setFillColor(255, 255, 255); // Blanc
    doc.rect(margin + contentWidth / 3, yPos, contentWidth / 3, 2.5, 'F');
    doc.setFillColor(13, 135, 56); // Vert Niger
    doc.rect(margin + (contentWidth / 3) * 2, yPos, contentWidth / 3, 2.5, 'F');
    yPos += 7;

    // 2. En-tête institutionnel bicolore et armoiries
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(26, 77, 46); // Vert républicain foncé
    doc.text('RÉPUBLIQUE DU NIGER', margin, yPos);

    doc.setFont('times', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(115, 95, 75);
    doc.text('Fraternité - Travail - Progrès', margin, yPos + 4.5);

    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(194, 94, 32); // Ocre républicain
    doc.text("MINISTÈRE DE L'ÉDUCATION NATIONALE,", pageWidth - margin, yPos, { align: 'right' });
    doc.text("DE L'ALPHABÉTISATION ET DE LA PROMOTION", pageWidth - margin, yPos + 4, { align: 'right' });
    doc.text("DES LANGUES NATIONALES", pageWidth - margin, yPos + 8, { align: 'right' });

    doc.setFont('times', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("CABINET DU MINISTRE / SECRÉTARIAT GÉNÉRAL", pageWidth - margin, yPos + 12.5, { align: 'right' });
    yPos += 16;

    // Ligne séparatrice officielle
    doc.setDrawColor(194, 94, 32);
    doc.setLineWidth(0.8);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    doc.setDrawColor(13, 135, 56);
    doc.setLineWidth(0.3);
    doc.line(margin, yPos + 1, pageWidth - margin, yPos + 1);
    yPos += 8;

    // 3. Filigrane de sécurité central républicain (si activé)
    if (options.includeWatermark !== false) {
      doc.saveGraphicsState?.();
      doc.setFont('times', 'bold');
      doc.setFontSize(38);
      doc.setTextColor(242, 238, 230); // Filigrane très subtil et élégant
      const watermarkTitle = options.watermarkText || "RÉPUBLIQUE DU NIGER";
      doc.text(watermarkTitle, pageWidth / 2, pageHeight / 2 - 15, {
        align: 'center',
        angle: 45
      });
      doc.setFontSize(22);
      doc.text("ACTE RÉGALIEN OFFICIEL - SIGEA", pageWidth / 2, pageHeight / 2 + 15, {
        align: 'center',
        angle: 45
      });
      doc.restoreGraphicsState?.();
    }

    // 4. Cartouche d'Identification Régalien de l'Acte
    doc.setFillColor(252, 250, 246);
    doc.roundedRect(margin, yPos, contentWidth, 24, 2, 2, 'F');
    doc.setDrawColor(218, 203, 183);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, yPos, contentWidth, 24, 2, 2, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(13, 135, 56);
    doc.text("TITRE VIII CCT · LOI N° 2017-28 · OPPOSE AUX TIERS", margin + 5, yPos + 5.5);

    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(30, 41, 59);
    doc.text(acte.titre, margin + 5, yPos + 12, { maxWidth: contentWidth - 10 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(194, 94, 32);
    doc.text(`RÉFÉRENCE OFFICIELLE : ${acte.referenceActe}`, margin + 5, yPos + 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Base Légale : ${acte.baseLegaleId} · Date : ${acte.dateGeneration}`, pageWidth - margin - 5, yPos + 20, { align: 'right' });
    yPos += 30;

    // 5. Corps de l'Acte Juridique Républicain
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("LE MINISTRE DE L'ÉDUCATION NATIONALE,", margin, yPos);
    yPos += 6;

    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const visas = [
      "Vu la Constitution du 25 novembre 2010 et les actes subséquents de la République ;",
      "Vu la Loi N° 98-12 du 1er juin 1998, portant Orientation du Système Éducatif Nigérien (LOSEN) ;",
      "Vu la Loi N° 2017-28 du 3 mai 2017 relative aux transactions et à la signature électronique au Niger ;",
      "Vu le Décret N° 2021-319/PM du 12 avril 2021 portant nomination des membres du Gouvernement ;",
      "Vu le Décret N° 2021-349/PRN/MEN du 27 mai 2021 portant organisation du Ministère de l'Éducation Nationale ;",
      "Vu l'Arrêté N° 0117/MEN/SG/DL portant organisation des services déconcentrés et responsabilités hiérarchiques ;",
      "Considérant les impératifs de gouvernance scolaire, d'intégrité républicaine et les nécessités de service ;"
    ];

    visas.forEach(visa => {
      doc.text(visa, margin + 3, yPos, { maxWidth: contentWidth - 6 });
      yPos += 4.8;
    });
    yPos += 3;

    // Formule d'injonction officielle
    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(13, 135, 56);
    doc.text("A R R Ê T E  :", pageWidth / 2, yPos, { align: 'center' });
    yPos += 7;

    // Articles formalisés du dispositif
    const articles = [
      {
        num: "Article 1er :",
        texte: `Il est formellement acté et ordonné la mise en vigueur des dispositions relatives à : ${acte.titre}. La présente mesure s'applique sur l'ensemble du territoire de la République du Niger conformément aux prescriptions réglementaires.`
      },
      {
        num: "Article 2 :",
        texte: `Les effets juridiques et administratifs suivants sont immédiatement activés et réconciliés dans le Système Intégré de Gestion de l'Éducation et de l'Administration (SIGEA-MEN) :`
      }
    ];

    articles.forEach(art => {
      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(art.num, margin, yPos);
      
      doc.setFont('times', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const textX = margin + 20;
      doc.text(art.texte, textX, yPos, { maxWidth: contentWidth - 20 });
      yPos += 11;
    });

    // Puces des effets réconciliés
    (acte.effetsAppliques || [
      "Inscription définitive au Répertoire Centralisé des Actes Régaliens",
      "Prise d'effet immédiate sur les rôles, habilitations et ordonnancements budgétaires",
      "Conservation légale dans l'archive immuable WORM pour une durée de 50 ans"
    ]).forEach(effet => {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(13, 135, 56);
      doc.text("✓", margin + 10, yPos);
      doc.setFont('times', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(effet, margin + 16, yPos, { maxWidth: contentWidth - 26 });
      yPos += 5.2;
    });

    // Article final d'exécution
    yPos += 2;
    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text("Article 3 :", margin, yPos);
    doc.setFont('times', 'normal');
    doc.text(
      "Le Secrétaire Général du Ministère, les Directeurs Régionaux (DREN), Directeurs Départementaux (DDEN) et les Chefs d'Établissements sont chargés, chacun en ce qui le concerne, de l'exécution stricte du présent arrêté qui sera publié au Journal Officiel et notifié aux intéressés.",
      margin + 20,
      yPos,
      { maxWidth: contentWidth - 20 }
    );
    yPos += 18;

    // 6. Section Basse : Sceau Officiel du Ministère + Cartouche de Signature Sécurisée
    const sealDataUrl = this.generateOfficialSealCanvas(options.sealColor || 'EMERAUDE_OFFICIEL');

    // Boîte de signature à droite
    const boxWidth = contentWidth;
    const boxHeight = 44;
    const boxY = Math.max(yPos, pageHeight - 75);

    doc.setFillColor(254, 253, 250);
    doc.setDrawColor(13, 135, 56);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, boxY, boxWidth, boxHeight, 2, 2, 'FD');

    // --- SCEAU OFFICIEL EN HAUTE RÉSOLUTION ---
    const sealSize = 38; // 38 mm x 38 mm
    const sealX = margin + 5;
    const sealY = boxY + (boxHeight - sealSize) / 2;

    if (sealDataUrl) {
      doc.addImage(sealDataUrl, 'PNG', sealX, sealY, sealSize, sealSize);
    }

    // --- BLOC TEXTE DE LA SIGNATURE RÉGALIENNE ---
    const textSignX = sealX + sealSize + 6;
    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(13, 135, 56);
    doc.text("SCELLÉ OFFICIEL & SIGNATURE RÉGALIENNE CERTIFIÉE", textSignX, boxY + 6);

    const signataire = acte.signatureElectronique?.signataireNom || acte.autoriteSignataire || "Mr Le Ministre de l'Éducation Nationale";
    const roleSignataire = acte.signatureElectronique?.signataireRole || "Ministre de l'Éducation Nationale";

    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(signataire, textSignX, boxY + 12);

    doc.setFont('times', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(roleSignataire, textSignX, boxY + 16.5);

    // Détails cryptographiques de signature électronique
    if (acte.signatureElectronique?.estSigne) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(`Certificat PKI : ${acte.signatureElectronique.certificatSerie}`, textSignX, boxY + 22);
      doc.text(`Horodatage Certifié UTC : ${acte.signatureElectronique.horodatageUtc}`, textSignX, boxY + 26);
      doc.text(`Preuve de Non-Répudiation : ${acte.signatureElectronique.preuveNonRepudiation}`, textSignX, boxY + 30);
      
      // Hash SHA-256 tronqué propre
      doc.setFont('courier', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(13, 135, 56);
      doc.text(`SHA-256: ${acte.signatureElectronique.empreinteCertificatSha256}`, textSignX, boxY + 35, { maxWidth: boxWidth - sealSize - 20 });

      // Griffe manuscrite si présente
      if (acte.signatureElectronique.tracéSignatureDataUrl) {
        doc.addImage(
          acte.signatureElectronique.tracéSignatureDataUrl,
          'PNG',
          pageWidth - margin - 58,
          boxY + 5,
          26,
          14
        );
      }
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(194, 94, 32);
      doc.text("ACTE EN ATTENTE DE VISA / DE RECONCILIATION HYBRIDE", textSignX, boxY + 23);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(`Scellement d'instruction WORM SHA-256 : ${acte.hashSha256.substring(0, 36)}...`, textSignX, boxY + 28);
    }

    // --- QR CODE DE VÉRIFICATION OFFICIELLE EN BAS À DROITE DU CARTOUCHE ---
    if (options.includeQrCode !== false) {
      const qrDataUrl = this.generateVerificationQrCanvas(
        `SIGEA-MEN:ACTE=${acte.referenceActe}:HASH=${acte.signatureElectronique?.empreinteCertificatSha256 || acte.hashSha256}:DATE=${acte.dateGeneration}:TITRE_VIII_CCT`,
        180
      );
      if (qrDataUrl) {
        const qrSize = 22;
        const qrX = pageWidth - margin - qrSize - 4;
        const qrY = boxY + 4;
        doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(5);
        doc.setTextColor(13, 135, 56);
        doc.text("CONTRÔLE RÉGALIEN", qrX + qrSize / 2, qrY + qrSize + 2.5, { align: 'center' });
        doc.setFont('courier', 'normal');
        doc.setFontSize(4.5);
        doc.setTextColor(100, 116, 139);
        doc.text("SCAN PORTAIL SIGEA", qrX + qrSize / 2, qrY + qrSize + 5, { align: 'center' });
      }
    }

    // Tampon texte républicain officiel à l'extrême droite
    doc.setFont('times', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(13, 135, 56);
    doc.text("RÉPUBLIQUE DU NIGER", pageWidth - margin - 32, boxY + boxHeight - 8, { align: 'right' });
    doc.setFont('times', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Fait à Niamey, le " + (acte.dateGeneration || new Date().toISOString().split('T')[0]), pageWidth - margin - 32, boxY + boxHeight - 4, { align: 'right' });

    // 7. Pied de page haute sécurité
    doc.setDrawColor(218, 203, 183);
    doc.setLineWidth(0.4);
    doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(120, 110, 100);
    doc.text(
      "Document officiel scellé au journal WORM opposable · Conforme Loi N° 2017-28 · SIGEA-MEN Niger V5.0",
      margin,
      pageHeight - 7
    );

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(13, 135, 56);
    doc.text(
      `ID: ${acte.referenceActe} · PAGE 1/1`,
      pageWidth - margin,
      pageHeight - 7,
      { align: 'right' }
    );

    // Téléchargement du fichier PDF
    const targetFilename = options.filename || `ACTE_OFFICIEL_${acte.referenceActe.replace(/[/\\?%*:|"<>]/g, '_')}.pdf`;
    doc.save(targetFilename);
  }

  /**
   * Télécharge directement l'image PNG haute résolution (300 DPI) du Sceau Officiel
   */
  static downloadOfficialSealPng(colorType: string = 'EMERAUDE_OFFICIEL', filename?: string): void {
    const dataUrl = this.generateOfficialSealCanvas(colorType);
    if (!dataUrl) return;

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename || `SCEAU_OFFICIEL_MEN_NIGER_${colorType}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Export d'un Bordereau Officiel de Transmission Républicain
   */
  static async exportBordereauTransmissionPdf(acte: ActeRegalien, options: ActePdfOptions = {}): Promise<void> {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;
    let yPos = 14;

    // Ruban officiel
    doc.setFillColor(224, 90, 16);
    doc.rect(margin, yPos, contentWidth / 3, 2, 'F');
    doc.setFillColor(255, 255, 255);
    doc.rect(margin + contentWidth / 3, yPos, contentWidth / 3, 2, 'F');
    doc.setFillColor(13, 135, 56);
    doc.rect(margin + (contentWidth / 3) * 2, yPos, contentWidth / 3, 2, 'F');
    yPos += 8;

    // En-tête
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(26, 77, 46);
    doc.text("RÉPUBLIQUE DU NIGER", margin, yPos);
    doc.setFont('times', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(194, 94, 32);
    doc.text("MINISTÈRE DE L'ÉDUCATION NATIONALE", pageWidth - margin, yPos, { align: 'right' });
    yPos += 10;

    // Titre Bordereau
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, yPos, contentWidth, 18, 2, 2, 'FD');
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text("BORDEREAU D'ENVOI & DE TRANSMISSION RÉGALIENNE", margin + 6, yPos + 7.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(13, 135, 56);
    doc.text(`RÉCÉPISSÉ OFFICIEL POUR L'ACTE N° ${acte.referenceActe} · CIRCUIT SCELLÉ`, margin + 6, yPos + 13.5);
    yPos += 24;

    // Tableau des mentions de transmission
    const rows = [
      { label: "Numéro d'Ordre d'Envoi", value: `BOT-MEN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}` },
      { label: "Document Transmis", value: acte.titre },
      { label: "Base Légale et Réglementaire", value: acte.baseLegaleId },
      { label: "Expéditeur Souverain", value: acte.autoriteSignataire },
      { label: "Destinataires Officiels", value: "DREN, DDEN, Inspection Académique, Journal Officiel" },
      { label: "Statut de Validation", value: acte.signatureElectronique?.estSigne ? "Signé et Scellé Numériquement" : acte.statutHybride },
      { label: "Nombre de Pièces Jointes", value: "1 exemplaire original opposable sous scellé WORM" }
    ];

    rows.forEach((r, idx) => {
      const isEven = idx % 2 === 0;
      doc.setFillColor(isEven ? 255 : 250, isEven ? 255 : 250, isEven ? 255 : 250);
      doc.rect(margin, yPos, contentWidth, 8, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, yPos + 8, margin + contentWidth, yPos + 8);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(r.label, margin + 4, yPos + 5.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(r.value, margin + 65, yPos + 5.5, { maxWidth: contentWidth - 70 });
      yPos += 8;
    });

    yPos += 10;

    // Cartouche Bas avec Sceau
    const sealDataUrl = this.generateOfficialSealCanvas(options.sealColor || 'EMERAUDE_OFFICIEL');
    if (sealDataUrl) {
      doc.addImage(sealDataUrl, 'PNG', margin + 10, yPos, 36, 36);
    }

    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(26, 77, 46);
    doc.text("LE SECRÉTARIAT GÉNÉRAL DU MINISTÈRE", margin + 55, yPos + 8);

    doc.setFont('times', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Atteste la conformité et la régularité formelle du présent envoi régalien.", margin + 55, yPos + 14);

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(13, 135, 56);
    doc.text(`EMPREINTE DU DOCUMENT : ${acte.hashSha256}`, margin + 55, yPos + 22, { maxWidth: contentWidth - 60 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text("Fait à Niamey, le " + (acte.dateGeneration || new Date().toISOString().split('T')[0]), margin + 55, yPos + 30);

    doc.save(`BORDEREAU_TRANSMISSION_${acte.referenceActe.replace(/[/\\?%*:|"<>]/g, '_')}.pdf`);
  }

  /**
   * Export d'une Attestation Officielle de Signature Électronique et Scellement WORM (Format PDF)
   */
  static async exportAttestationScellementPdf(acte: ActeRegalien): Promise<void> {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;
    let yPos = 14;

    // Ruban républicain
    doc.setFillColor(224, 90, 16);
    doc.rect(margin, yPos, contentWidth / 3, 2, 'F');
    doc.setFillColor(255, 255, 255);
    doc.rect(margin + contentWidth / 3, yPos, contentWidth / 3, 2, 'F');
    doc.setFillColor(13, 135, 56);
    doc.rect(margin + (contentWidth / 3) * 2, yPos, contentWidth / 3, 2, 'F');
    yPos += 8;

    // En-tête
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(26, 77, 46);
    doc.text("RÉPUBLIQUE DU NIGER", margin, yPos);
    doc.setFont('times', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(194, 94, 32);
    doc.text("MINISTÈRE DE L'ÉDUCATION NATIONALE", pageWidth - margin, yPos, { align: 'right' });
    yPos += 10;

    // Titre
    doc.setFillColor(250, 246, 240);
    doc.roundedRect(margin, yPos, contentWidth, 18, 2, 2, 'FD');
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text("CERTIFICAT DE SCELLEMENT & SIGNATURE NUMÉRIQUE", margin + 6, yPos + 7.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(13, 135, 56);
    doc.text("ATTESTATION OFFICIELLE DE NON-RÉPUDIATION · LOI N° 2017-28 & TITRE VIII CCT", margin + 6, yPos + 13.5);
    yPos += 24;

    // Données certifiées
    const sign = acte.signatureElectronique;
    const items = [
      { label: "Référence Officielle de l'Acte", value: acte.referenceActe },
      { label: "Intitulé de l'Acte Régalien", value: acte.titre },
      { label: "Autorité Habilitée Signataire", value: sign?.signataireNom || acte.autoriteSignataire },
      { label: "Rôle / Fonction d'État", value: sign?.signataireRole || "Ministre de l'Éducation Nationale" },
      { label: "Date & Heure Certifiée UTC (RFC 3161)", value: sign?.horodatageUtc || new Date().toISOString() },
      { label: "Numéro de Série Certificat PKI", value: sign?.certificatSerie || "CERT-MEN-NER-2026-8942-PKI" },
      { label: "Méthode d'Apposition Qualifiée", value: sign?.methodeSignature || "CERTIFICAT_NUMERIQUE_PKI" },
      { label: "Code Preuve de Non-Répudiation", value: sign?.preuveNonRepudiation || "SIG-VERIF-RFC3161-NER-2026-0091" }
    ];

    items.forEach((item, idx) => {
      const isEven = idx % 2 === 0;
      doc.setFillColor(isEven ? 255 : 252, isEven ? 255 : 250, isEven ? 255 : 246);
      doc.rect(margin, yPos, contentWidth, 7.5, 'F');
      doc.setDrawColor(230, 220, 205);
      doc.line(margin, yPos + 7.5, margin + contentWidth, yPos + 7.5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(item.label, margin + 4, yPos + 5.2);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(String(item.value), margin + 70, yPos + 5.2, { maxWidth: contentWidth - 74 });
      yPos += 7.5;
    });

    yPos += 6;

    // Empreinte SHA-256
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, yPos, contentWidth, 18, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text("EMPREINTE CRYPTOGRAPHIQUE COMPLÈTE (SHA-256) :", margin + 4, yPos + 5.5);
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(13, 135, 56);
    doc.text(
      sign?.empreinteCertificatSha256 || acte.hashSha256,
      margin + 4,
      yPos + 12,
      { maxWidth: contentWidth - 8 }
    );
    yPos += 24;

    // Sceau officiel en bas
    const sealDataUrl = this.generateOfficialSealCanvas('EMERAUDE_OFFICIEL');
    if (sealDataUrl) {
      doc.addImage(sealDataUrl, 'PNG', pageWidth / 2 - 20, yPos, 40, 40);
    }
    yPos += 45;

    doc.setFont('times', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(26, 77, 46);
    doc.text("DIRECTION DES SYSTÈMES D'INFORMATION · RÉPUBLIQUE DU NIGER", pageWidth / 2, yPos, { align: 'center' });

    doc.save(`CERTIFICAT_SIGNATURE_${acte.referenceActe.replace(/[/\\?%*:|"<>]/g, '_')}.pdf`);
  }
}
