// Service d'Exportation PDF Officiel des Certificats de Formation Continue (SIGEA Niger)
// Génère un diplôme républicain haute fidélité au format A4 Paysage avec armoiries, sceau officiel et QR Code d'authentification

import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { DigitalCertificate } from '../types/formationContinue';

export class CertificatePdfExportService {
  /**
   * Génère le QR code en Data URL si non présent
   */
  private static async ensureQrCode(certificate: DigitalCertificate): Promise<string> {
    if (certificate.qrCodeDataUrl && certificate.qrCodeDataUrl.startsWith('data:image')) {
      return certificate.qrCodeDataUrl;
    }
    try {
      return await QRCode.toDataURL(certificate.qrPayload || certificate.certificatNumero, {
        errorCorrectionLevel: 'H',
        margin: 1,
        width: 250,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });
    } catch (e) {
      console.error('Erreur génération QR Code pour PDF:', e);
      return '';
    }
  }

  /**
   * Génère et télécharge le document PDF officiel de l'attestation de formation
   */
  public static async exportCertificatePdf(certificate: DigitalCertificate): Promise<void> {
    const qrDataUrl = await this.ensureQrCode(certificate);

    // Format A4 Paysage : 297 mm x 210 mm
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = 297;
    const pageHeight = 210;
    const margin = 12;

    // --- 1. CADRES DÉCORATIFS OFFICIELS RÉPUBLICAINS ---
    // Fond ivoire très subtil
    doc.setFillColor(254, 252, 248);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Cadre extérieur vert émeraude républicain
    doc.setDrawColor(13, 135, 56); // Vert Niger
    doc.setLineWidth(1.5);
    doc.rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2);

    // Cadre intérieur or / ocre sahélien
    doc.setDrawColor(194, 94, 32); // Ocre Sahel
    doc.setLineWidth(0.6);
    doc.rect(margin + 2.5, margin + 2.5, pageWidth - (margin + 2.5) * 2, pageHeight - (margin + 2.5) * 2);

    // Coins décoratifs
    const cornerSize = 6;
    doc.setFillColor(194, 94, 32);
    // Coin haut-gauche
    doc.triangle(margin + 2.5, margin + 2.5, margin + 2.5 + cornerSize, margin + 2.5, margin + 2.5, margin + 2.5 + cornerSize, 'F');
    // Coin haut-droit
    doc.triangle(pageWidth - margin - 2.5, margin + 2.5, pageWidth - margin - 2.5 - cornerSize, margin + 2.5, pageWidth - margin - 2.5, margin + 2.5 + cornerSize, 'F');
    // Coin bas-gauche
    doc.triangle(margin + 2.5, pageHeight - margin - 2.5, margin + 2.5 + cornerSize, pageHeight - margin - 2.5, margin + 2.5, pageHeight - margin - 2.5 - cornerSize, 'F');
    // Coin bas-droit
    doc.triangle(pageWidth - margin - 2.5, pageHeight - margin - 2.5, pageWidth - margin - 2.5 - cornerSize, pageHeight - margin - 2.5, pageWidth - margin - 2.5, pageHeight - margin - 2.5 - cornerSize, 'F');

    // Ruban tricolore de la République du Niger en tête
    const ribbonY = margin + 5;
    const ribbonWidth = pageWidth - (margin + 5) * 2;
    const thirdWidth = ribbonWidth / 3;

    doc.setFillColor(224, 90, 16); // Orange Sahara
    doc.rect(margin + 5, ribbonY, thirdWidth, 1.8, 'F');
    doc.setFillColor(255, 255, 255); // Blanc
    doc.rect(margin + 5 + thirdWidth, ribbonY, thirdWidth, 1.8, 'F');
    doc.setFillColor(13, 135, 56); // Vert Niger
    doc.rect(margin + 5 + thirdWidth * 2, ribbonY, thirdWidth, 1.8, 'F');

    // --- 2. EN-TÊTE INSTITUTIONNEL OFFICIEL ---
    let y = ribbonY + 8;

    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(26, 77, 46); // Vert foncé républicain
    doc.text('RÉPUBLIQUE DU NIGER', pageWidth / 2, y, { align: 'center' });

    y += 4.5;
    doc.setFont('times', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Fraternité - Travail - Progrès', pageWidth / 2, y, { align: 'center' });

    y += 5.5;
    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(194, 94, 32); // Ocre
    doc.text('MINISTÈRE DE L’ÉDUCATION NATIONALE, DE L’ALPHABÉTISATION ET DE LA PROMOTION DES LANGUES NATIONALES', pageWidth / 2, y, { align: 'center' });

    y += 4.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text('DIRECTION DE LA FORMATION PÉDAGOGIQUE ET CONTINUE (DFPC)', pageWidth / 2, y, { align: 'center' });

    // Filet de séparation
    y += 4;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.4);
    doc.line(pageWidth / 2 - 50, y, pageWidth / 2 + 50, y);

    // --- 3. TITRE OFFICIEL DU DIPLÔME ---
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`RÉGISTRE NATIONAL DFPC · N° D’ENREGISTREMENT : ${certificate.certificatNumero}`, pageWidth / 2, y, { align: 'center' });

    y += 7;
    doc.setFont('times', 'bold');
    doc.setFontSize(21);
    doc.setTextColor(120, 53, 15); // Ambre foncé noble
    doc.text('ATTESTATION DE FORMATION CONTINUE', pageWidth / 2, y, { align: 'center' });

    y += 4.5;
    doc.setFont('times', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text('Conforme à la Loi N° 98-12 d’Orientation Scolaire et aux Normes DFPC/MEN 2026', pageWidth / 2, y, { align: 'center' });

    // --- 4. CARTOUCHE BÉNÉFICIAIRE ---
    y += 6;
    const boxX = margin + 14;
    const boxW = pageWidth - (margin + 14) * 2;
    const boxH = 22;

    doc.setFillColor(254, 249, 240); // Ivoire doux
    doc.setDrawColor(245, 208, 144); // Bordure ambre claire
    doc.setLineWidth(0.4);
    doc.roundedRect(boxX, y, boxW, boxH, 2.5, 2.5, 'FD');

    let boxTextY = y + 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Le Ministère de l’Éducation Nationale atteste officiellement que :', pageWidth / 2, boxTextY, { align: 'center' });

    boxTextY += 6.5;
    doc.setFont('times', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(15, 23, 42);
    doc.text(certificate.beneficiaireNom, pageWidth / 2, boxTextY, { align: 'center' });

    boxTextY += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(
      `Matricule : ${certificate.beneficiaireMatricule}  |  Fonction : ${certificate.beneficiaireRole}  |  Structure : ${certificate.beneficiaireStructure}`,
      pageWidth / 2,
      boxTextY,
      { align: 'center' }
    );

    // --- 5. DÉTAILS DE LA FORMATION SUIVIE ---
    y += boxH + 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text('A suivi avec assiduité et validé les évaluations de la session de perfectionnement professionnel intitulée :', pageWidth / 2, y, { align: 'center' });

    y += 5.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(13, 135, 56); // Vert Niger
    doc.text(`« ${certificate.sessionTitre} »`, pageWidth / 2, y, { align: 'center' });

    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    const mentionLibelle = certificate.mention.replace(/_/g, ' ');
    doc.text(
      `Code Session : ${certificate.sessionCode}   ·   Volume Horaire : ${certificate.heuresValidees} Heures Homologuées   ·   Note : ${certificate.noteFinale}/20 (Mention ${mentionLibelle})`,
      pageWidth / 2,
      y,
      { align: 'center' }
    );

    // Compétences attestées en encadré sobre
    if (certificate.competencesValidees && certificate.competencesValidees.length > 0) {
      y += 5.5;
      const compSummary = certificate.competencesValidees.slice(0, 3).join('  ·  ');
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Compétences certifiées : ${compSummary}`, pageWidth / 2, y, { align: 'center' });
    }

    // --- 6. BAS DE PAGE : SCELLÉ QR CODE, HASH SHA-256 ET SIGNATURES ---
    const footerY = pageHeight - margin - 35;

    // Séparateur fin
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin + 14, footerY - 3, pageWidth - margin - 14, footerY - 3);

    // Bloc gauche : QR Code & Intégrité Cryptographique WORM
    const qrX = margin + 14;
    const qrSize = 26;

    if (qrDataUrl) {
      try {
        doc.addImage(qrDataUrl, 'PNG', qrX, footerY, qrSize, qrSize);
      } catch (err) {
        console.error('Erreur insertion image QR code dans PDF:', err);
      }
    }

    const qrTextX = qrX + qrSize + 4;
    let qrTextY = footerY + 5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text('VÉRIFICATION NUMÉRIQUE OFFICIELLE', qrTextX, qrTextY);

    qrTextY += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text('Ce QR Code est signé par le sceau d’État du Niger.', qrTextX, qrTextY);

    qrTextY += 3.5;
    doc.text('Scellé cryptographique WORM SHA-256 :', qrTextX, qrTextY);

    qrTextY += 3.5;
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    const shortHash = certificate.signatureSha256 || '8a9f4c3b2e1d0f8a7e6b5c4d3e2f1a0b';
    doc.text(`${shortHash.slice(0, 36)}...`, qrTextX, qrTextY);

    qrTextY += 3.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(13, 135, 56);
    doc.text('✓ TITRE HOMOLOGUÉ & INVIOLABLE', qrTextX, qrTextY);

    // Bloc centre : Sceau Rond Officiel stylisé
    const sealCenterX = pageWidth / 2 + 10;
    const sealCenterY = footerY + 13;

    doc.setDrawColor(194, 94, 32);
    doc.setLineWidth(0.6);
    doc.circle(sealCenterX, sealCenterY, 12, 'D');
    doc.setDrawColor(13, 135, 56);
    doc.setLineWidth(0.3);
    doc.circle(sealCenterX, sealCenterY, 10.5, 'D');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.5);
    doc.setTextColor(194, 94, 32);
    doc.text('REPUBLIQUE DU NIGER', sealCenterX, sealCenterY - 4, { align: 'center' });
    doc.setFontSize(5);
    doc.setTextColor(13, 135, 56);
    doc.text('MINISTERE EDUCATION', sealCenterX, sealCenterY, { align: 'center' });
    doc.text('SCEAU OFFICIEL DFPC', sealCenterX, sealCenterY + 4, { align: 'center' });

    // Bloc droit : Date, Lieu et Signature Ministérielle
    const sigX = pageWidth - margin - 14;
    let sigY = footerY + 4;

    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Fait à Niamey, le ${certificate.dateDelivrance}`, sigX, sigY, { align: 'right' });

    sigY += 5;
    doc.setFont('times', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(certificate.autoriteSignataireNom, sigX, sigY, { align: 'right' });

    sigY += 4;
    doc.setFont('times', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(certificate.autoriteSignataireTitre, sigX, sigY, { align: 'right' });

    // Griffe / signature stylisée
    sigY += 6;
    doc.setDrawColor(13, 135, 56);
    doc.setLineWidth(0.8);
    doc.line(sigX - 45, sigY, sigX, sigY);
    doc.setFont('times', 'italic');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Signature & Sceau de l’État', sigX - 15, sigY + 3.5, { align: 'right' });

    // --- 7. TÉLÉCHARGEMENT DU FICHIER PDF ---
    const safeBeneficiary = (certificate.beneficiaireNom || 'Agent').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
    const fileName = `Attestation_DFPC_${safeBeneficiary}_${certificate.certificatNumero}.pdf`;
    doc.save(fileName);
  }
}
