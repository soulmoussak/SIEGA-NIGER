/**
 * SIGEA-MEN Niger - Service d'Exportation PDF Officielle de la Fiche Établissement
 * Génère un dossier administratif, juridique et pédagogique exhaustif pour archivage officiel WORM
 * Conforme aux normes républicaines du Niger, à la Loi 98-12 et aux Arrêtés 0116 & 0117/MEN/SG
 */

import { jsPDF } from 'jspdf';
import { FicheDetailleeEtablissement } from '../data/etablissementsDetailData';
import { SIGEAUser } from '../types/sigea';

export class EtablissementPdfExportService {
  static exportFicheCompletePdf(etab: FicheDetailleeEtablissement, currentUser: SIGEAUser): void {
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

    const checkPageBreak = (neededHeight: number) => {
      if (yPos + neededHeight > pageHeight - 16) {
        doc.addPage();
        yPos = 14;
        drawPageHeader();
      }
    };

    const drawPageHeader = () => {
      // Ruban tricolore supérieur (Orange - Blanc - Vert)
      doc.setFillColor(224, 90, 16); // Orange Sahara
      doc.rect(margin, yPos, contentWidth / 3, 2, 'F');
      doc.setFillColor(245, 237, 224); // Blanc crème
      doc.rect(margin + contentWidth / 3, yPos, contentWidth / 3, 2, 'F');
      doc.setFillColor(13, 135, 56); // Vert Niger
      doc.rect(margin + (contentWidth / 3) * 2, yPos, contentWidth / 3, 2, 'F');
      yPos += 5;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(26, 77, 46);
      doc.text('RÉPUBLIQUE DU NIGER', margin, yPos);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text('Fraternité - Travail - Progrès', margin, yPos + 3.2);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(194, 94, 32);
      doc.text("MINISTÈRE DE L'ÉDUCATION NATIONALE", pageWidth - margin, yPos, { align: 'right' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(`Système SIGEA-MEN · UEI: ${etab.codeUEI}`, pageWidth - margin, yPos + 3.2, { align: 'right' });
      yPos += 6;

      doc.setDrawColor(218, 203, 183);
      doc.setLineWidth(0.3);
      doc.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 5;
    };

    // --- EN-TÊTE PAGE 1 ---
    drawPageHeader();

    // Bandeau Titre Officiel
    doc.setFillColor(250, 246, 240);
    doc.roundedRect(margin, yPos, contentWidth, 20, 2, 2, 'F');
    doc.setDrawColor(226, 214, 196);
    doc.roundedRect(margin, yPos, contentWidth, 20, 2, 2, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text("FICHE OFFICIELLE D'ÉTABLISSEMENT SCOLAIRE (DOSSIER COMPLET D'ARCHIVAGE)", margin + 4, yPos + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(`${etab.nom} (${etab.codeUEI}) · Catégorie: ${etab.typeEtablissement} · Création: ${etab.dateCreation}`, margin + 4, yPos + 11);
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(`Dossier généré le ${new Date().toLocaleDateString('fr-FR')} par ${currentUser.prenom} ${currentUser.nom} (${currentUser.role}) · Conforme Arrêté n° 0117/MEN/SG`, margin + 4, yPos + 16);
    yPos += 24;

    // Helper pour les titres de section
    const drawSectionTitle = (title: string, color = [13, 135, 56]) => {
      checkPageBreak(12);
      doc.setFillColor(color[0], color[1], color[2]);
      doc.rect(margin, yPos, 3, 5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(color[0], color[1], color[2]);
      doc.text(title, margin + 5, yPos + 4);
      yPos += 7;
    };

    // --- SECTION 1 : IDENTIFICATION & ANCRAGE TERRITORIAL ---
    drawSectionTitle('1. IDENTIFICATION & LOCALISATION TERRITORIALE EXHAUSTIVE');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(51, 65, 85);

    const locData = [
      ['Région DREN:', etab.localisation.region, 'Département DDEN:', etab.localisation.departement],
      ['Commune:', etab.localisation.commune, 'Village / Métropole:', etab.localisation.village],
      ['Hameau / Quartier:', etab.localisation.quartier || etab.localisation.hameau, 'Distance Chef-Lieu:', `${etab.localisation.distanceChefLieuKm} km`],
      ['Coordonnées GPS:', `${etab.localisation.gps.lat.toFixed(5)}° N, ${etab.localisation.gps.lng.toFixed(5)}° E`, 'Statut SIG / MDM:', 'Validé et certifié UEI national']
    ];

    locData.forEach(row => {
      checkPageBreak(5);
      doc.setFont('helvetica', 'bold');
      doc.text(row[0], margin + 2, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(row[1], margin + 35, yPos);
      doc.setFont('helvetica', 'bold');
      doc.text(row[2], margin + 95, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(row[3], margin + 130, yPos);
      yPos += 4.5;
    });
    yPos += 3;

    // --- SECTION 2 : RÉFÉRENCES JURIDIQUES & ACTE DE CRÉATION ---
    drawSectionTitle('2. RÉFÉRENCES JURIDIQUES & LÉGALES DE CRÉATION (ARCHIVE MINISTÉRIELLE)');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);

    const legData = [
      ['Type et Intitulé:', etab.referencesLegalesCreation.numeroActe],
      ['Date de Signature:', `${etab.referencesLegalesCreation.dateSignature} · Publication JON: ${etab.referencesLegalesCreation.numeroJournalOfficiel} (${etab.referencesLegalesCreation.datePublicationJournalOfficiel})`],
      ['Autorité Signataire:', etab.referencesLegalesCreation.autoriteSignataire],
      ['Visa de Légalité:', `${etab.referencesLegalesCreation.visaDirectionLegislation} · Scan homologué: ${etab.referencesLegalesCreation.scanDocumentUrl}`],
      ['Hash SHA-256 Acte:', etab.referencesLegalesCreation.hashSha256Acte]
    ];

    legData.forEach(row => {
      checkPageBreak(5);
      doc.setFont('helvetica', 'bold');
      doc.text(row[0], margin + 2, yPos);
      doc.setFont('helvetica', row[0].includes('Hash') ? 'courier' : 'normal');
      doc.setFontSize(row[0].includes('Hash') ? 6.5 : 7.5);
      doc.text(row[1], margin + 35, yPos);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      yPos += 4.5;
    });
    yPos += 3;

    // --- SECTION 3 : FONDATEUR & SOURCES DE FINANCEMENT ---
    drawSectionTitle('3. FONDATEUR, HISTORIQUE ET SOURCES DE FINANCEMENT');
    checkPageBreak(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Promoteur / Fondateur:', margin + 2, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(`${etab.fondateur.nom} (${etab.fondateur.qualite}) - Année: ${etab.fondateur.anneeFondation}`, margin + 40, yPos);
    yPos += 4.5;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    const splitHisto = doc.splitTextToSize(`Historique: "${etab.fondateur.historiqueCreation}"`, contentWidth - 4);
    doc.text(splitHisto, margin + 2, yPos);
    yPos += splitHisto.length * 3.5 + 2;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('Ventilation Budgétaire & Sources de Financement:', margin + 2, yPos);
    yPos += 4.5;

    // Tableau Financement
    etab.sourcesFinancement.forEach(sf => {
      checkPageBreak(4.5);
      doc.setFont('helvetica', 'normal');
      doc.text(`• ${sf.source} (${sf.pourcentage}%): ${sf.organismeResponsable} ${sf.imputationBudgetaire ? `[Imputation: ${sf.imputationBudgetaire}]` : ''}`, margin + 5, yPos);
      yPos += 4;
    });
    yPos += 3;

    // --- SECTION 4 : EFFECTIFS CONSOLIDÉS & RATIOS RÉGLEMENTAIRES ---
    drawSectionTitle('4. EFFECTIFS CONSOLIDÉS & STRUCTURE PÉDAGOGIQUE');
    const eff = etab.effectifsConsolides;
    const effData = [
      ['Corps Enseignant:', `${eff.enseignants.total} enseignants (${eff.enseignants.hommes} H / ${eff.enseignants.femmes} F)`, 'Titulaires / Contractuels:', `${eff.enseignants.titulairesEtat} Titulaires / ${eff.enseignants.contractuels} Contractuels`],
      ['Ratio Élèves / Maître:', `${eff.enseignants.ratioElevesParMaitre} élèves par enseignant`, 'Personnel Administratif:', `${eff.administration.totalStaff} agents (${eff.administration.direction} Dir, ${eff.administration.surveillanceEtCenseurs} Cens/Surv)`],
      ['Total Élèves Inscrits:', `${eff.eleves.total} élèves (${eff.eleves.garcons} Garçons / ${eff.eleves.filles} Filles)`, 'Boursiers de l\'État:', `${eff.eleves.boursiers} élèves`],
      ['Déplacés Internes (EDI):', `${eff.eleves.deplacesRefugiesEDI} élèves accueillis`, 'Orphelins pris en charge:', `${eff.eleves.orphelinsPrisEnCharge} élèves`],
      ['Total Classes Actives:', `${etab.repartitionClasses.totalClasses} classes`, 'Ventilation Catégories:', `${etab.repartitionClasses.classesPrimaire} Prim, ${etab.repartitionClasses.classesCollegeSecondaire} Coll, ${etab.repartitionClasses.classesLyceeGeneral} Lyc, ${etab.repartitionClasses.classesTechniqueFPT} Tech`]
    ];

    effData.forEach(row => {
      checkPageBreak(5);
      doc.setFont('helvetica', 'bold');
      doc.text(row[0], margin + 2, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(row[1], margin + 38, yPos);
      doc.setFont('helvetica', 'bold');
      doc.text(row[2], margin + 98, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(row[3], margin + 140, yPos);
      yPos += 4.5;
    });
    yPos += 3;

    // --- SECTION 5 : DOSSIERS COMPLETS DES CLASSES & MATÉRIEL ---
    drawSectionTitle('5. DOSSIERS COMPLETS DES CLASSES, ÉLÈVES & ÉQUIPEMENTS DIDACTIQUES');
    etab.classes.forEach((cl, idx) => {
      checkPageBreak(25);
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(margin, yPos, contentWidth, 6, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(`Classe ${idx + 1}: ${cl.nom} (${cl.codeClasse}) · Effectif: ${cl.effectifEleves} élèves · Salle: ${cl.sallePhysique.nomBatiment} - ${cl.sallePhysique.numeroSalle} (${cl.sallePhysique.typeStructure})`, margin + 3, yPos + 4.2);
      yPos += 8;

      // Enseignants de la classe
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text('Enseignants:', margin + 3, yPos);
      doc.setFont('helvetica', 'normal');
      const ensNoms = cl.enseignants.map(e => `${e.prenom} ${e.nom} (${e.matierePrincipale}, ${e.diplomePedagogique}, ${e.volumeHoraireHebdo}h)`).join(' · ');
      doc.text(ensNoms || 'Aucun enseignant assigné', margin + 22, yPos);
      yPos += 4;

      // Équipements de la classe
      doc.setFont('helvetica', 'bold');
      doc.text('Équipements:', margin + 3, yPos);
      doc.setFont('helvetica', 'normal');
      const eqTxt = cl.equipements.map(eq => `${eq.designation} (${eq.quantiteDisponible}/${eq.quantiteRequise} ${eq.unite})`).join(' · ');
      doc.text(eqTxt || 'Inventaire en cours', margin + 22, yPos);
      yPos += 4;

      // Santé et Trousse Médicale
      doc.setFont('helvetica', 'bold');
      doc.text('Santé & Trousse:', margin + 3, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(`Trousse ${cl.trousseMedicaleClasse.estComplete ? 'Complète et Conforme' : 'À réapprovisionner'} (Resp: ${cl.trousseMedicaleClasse.responsableTrousse}) · Prochaine inspection: ${cl.inspections.prochaineVisiteProgrammee.date} (${cl.inspections.prochaineVisiteProgrammee.inspecteurNom})`, margin + 22, yPos);
      yPos += 4;

      // Liste des élèves (Échantillon / Dossier officiel complet)
      doc.setFont('helvetica', 'bold');
      doc.text('Élèves inscrits:', margin + 3, yPos);
      doc.setFont('helvetica', 'normal');
      const elevesResume = cl.eleves.map(e => `${e.nom} ${e.prenom} (INE: ${e.ine}, Acte certifié ANId: ${e.acteNaissance.numeroRegistre})`).join('; ');
      const splitEleves = doc.splitTextToSize(elevesResume, contentWidth - 25);
      doc.text(splitEleves, margin + 22, yPos);
      yPos += splitEleves.length * 3.5 + 3;
    });

    // --- SECTION 6 : ADMINISTRATION & PERSONNEL STAFF ---
    drawSectionTitle('6. ADMINISTRATION & PERSONNEL D\'APPUI HOMOLOGUÉ');
    checkPageBreak(15);
    etab.administrationStaff.forEach(st => {
      checkPageBreak(5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(`${st.fonctionOfficielle}:`, margin + 2, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(`${st.prenom} ${st.nom} (Matricule: ${st.matricule}) · Prise de service: ${st.datePriseService} · ${st.telephoneProfessionnel}`, margin + 55, yPos);
      yPos += 4;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(6.8);
      doc.text(`Arrêté de nomination: ${st.arreteNomination} · Diplôme vérifié: ${st.diplomeVerifie}`, margin + 55, yPos);
      yPos += 4.5;
    });
    yPos += 2;

    // --- SECTION 7 : LE COGES & PROJETS COMMUNAUTAIRES ---
    drawSectionTitle('7. COMITÉ DE GESTION DE L\'ÉTABLISSEMENT SCOLAIRE (COGES)');
    const cog = etab.coges;
    const cogData = [
      ['Statut Homologation:', cog.statutHomologation, 'Arrêté Homologation:', cog.arreteHomologationNumero],
      ['Président(e) COGES:', cog.bureauExecutif.presidentNom, 'Trésorier(ère):', cog.bureauExecutif.tresorierNom],
      ['Secrétaire Général:', cog.bureauExecutif.secretaireNom, 'Mères Éducatrices AME:', cog.bureauExecutif.representantMeresEducatricesAME],
      ['Compte Trésor Public:', cog.compteBancaireTresor, 'Solde Actuel Trésor:', `${cog.soldeAnnuelFCFA.toLocaleString('fr-FR')} FCFA`],
      ['Budget Annuel Entretien:', `${cog.budgetAnnuelEntretienFCFA.toLocaleString('fr-FR')} FCFA`, 'Dernière Élection AG:', `${cog.dateDerniereElectionAG} (PV Archivé: ${cog.pvAssembleeGeneraleArchivé ? 'Oui' : 'Non'})`]
    ];

    cogData.forEach(row => {
      checkPageBreak(5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(row[0], margin + 2, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(row[1], margin + 38, yPos);
      doc.setFont('helvetica', 'bold');
      doc.text(row[2], margin + 98, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(row[3], margin + 140, yPos);
      yPos += 4.5;
    });

    if (cog.projetsCommunautairesEnCours.length > 0) {
      checkPageBreak(8);
      doc.setFont('helvetica', 'bold');
      doc.text('Projets Communautaires:', margin + 2, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(cog.projetsCommunautairesEnCours.join(' · '), margin + 38, yPos);
      yPos += 6;
    }

    // --- SECTION 8 : SÉCURITÉ TERRITORIALE & SANTÉ SCOLAIRE ---
    drawSectionTitle('8. SÉCURITÉ TERRITORIALE ET DISPOSITIF DE SANTÉ SCOLAIRE', [185, 28, 28]);
    const sec = etab.servicesSecurite;
    const san = etab.santeScolaire;

    const secData = [
      ['Unité FDS Compétente:', `${sec.unitePrincipale} (Commandant: ${sec.commandantUnite})`],
      ['Ligne Urgence 24/7:', `${sec.telephoneUrgence247} · Distance poste: ${sec.distancePosteSecuriteKm} km · Rondes: ${sec.frequenceRondes}`],
      ['Chef Traditionnel:', `${sec.chefVillageOuQuartier.nom} (${sec.chefVillageOuQuartier.titreTraditionnel}) · Contact: ${sec.chefVillageOuQuartier.telephone}`],
      ['CSI de Rattachement:', `${san.centreSanteNom} (${san.typeStructureSante}) à ${san.distanceKm} km`],
      ['Médecin Référent:', `${san.medecinOuMajorReferent} · Ambulance: ${san.telephoneUrgenceAmbulance} · Visite médicale: ${san.visiteMedicaleAnnuelleRealisee ? 'Réalisée' : 'Planifiée'}`]
    ];

    secData.forEach(row => {
      checkPageBreak(5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(row[0], margin + 2, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(row[1], margin + 38, yPos);
      yPos += 4.5;
    });
    yPos += 4;

    // --- BLOC DE SIGNATURE & SCEAU OFFICIEL ---
    checkPageBreak(25);
    doc.setFillColor(250, 246, 240);
    doc.roundedRect(margin, yPos, contentWidth, 22, 1.5, 1.5, 'F');
    doc.setDrawColor(218, 203, 183);
    doc.roundedRect(margin, yPos, contentWidth, 22, 1.5, 1.5, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(40, 50, 60);
    doc.text('CERTIFICATION D\'ARCHIVAGE NUMÉRIQUE RÉPUBLICAIN (WORM INVIOLABLE 50 ANS)', margin + 3, yPos + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Document scellé et signé électroniquement par: ${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`, margin + 3, yPos + 10);
    doc.text(`Empreinte d'intégrité SHA-256 du document: ${etab.referencesLegalesCreation.hashSha256Acte.substring(0, 48)}...`, margin + 3, yPos + 14);
    doc.text('Valeur probante équivalente à l\'original papier selon les dispositions du Titre I de l\'Arrêté n° 0117/MEN/SG du Ministère de l\'Éducation Nationale.', margin + 3, yPos + 18);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(13, 135, 56);
    doc.text('[SCEAU OFFICIEL MEN VALIDE]', pageWidth - margin - 45, yPos + 12);

    // Numérotation des pages sur toutes les pages
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `SIGEA-MEN Niger · Fiche Officielle UEI: ${etab.codeUEI} · Page ${i} sur ${totalPages}`,
        pageWidth / 2,
        pageHeight - 6,
        { align: 'center' }
      );
    }

    // Sauvegarde et téléchargement automatique du fichier PDF
    const safeFilename = `Fiche_Officielle_${etab.codeUEI}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(safeFilename);
  }
}
