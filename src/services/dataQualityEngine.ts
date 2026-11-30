/**
 * SIGEA-MEN Niger - Moteur de Contrôle et Baromètre de la Qualité des Données
 * Conforme au Cahier des Charges Technique V5.0 (Titre IX & Annexe N)
 * 
 * 4 Piliers d'évaluation de la qualité :
 * 1. Complétude (taux de présence des champs obligatoires et contextuels)
 * 2. Conformité des Formats Républicains (INE, Matricule, Code UEI, Téléphone Niger +227)
 * 3. Base Légale Obligatoire (Référence valide dans le corpus juridique républicain)
 * 4. Exactitude & Fraîcheur (Cohérence temporelle et horodatage UTC)
 */

import { LegalRuleEngine } from './legalRuleEngine';

export interface CritereQualiteDetail {
  code: string;
  nom: string;
  pilier: 'COMPLETUDE' | 'CONFORMITE' | 'BASE_LEGALE' | 'EXACTITUDE';
  poids: number;
  estConforme: boolean;
  message: string;
  recommandation?: string;
}

export interface RapportQualiteDonnee {
  scoreGlobal: number; // 0 à 100
  statut: 'EXCELLENT' | 'ACCEPTABLE' | 'NON_CONFORME_BLOQUANT';
  scoresPiliers: {
    completude: number;
    conformite: number;
    baseLegale: number;
    exactitude: number;
  };
  estValidePourProduction: boolean;
  criteres: CritereQualiteDetail[];
  anomaliesBloquantes: string[];
  recommandations: string[];
}

export class DataQualityEngine {
  // Regex officiels pour le Ministère de l'Éducation Nationale du Niger
  private static REGEX_PATTERNS = {
    // Identifiant National Élève : ex NER-2026-001844 ou NER-2018-09412
    INE: /^NER-[0-9]{4}-[0-9]{4,8}$/i,
    // Matricule Fonction Publique / Contractuel : ex ENS-99412 ou AGT-84729 ou 12345/A
    MATRICULE: /^([A-Z]{2,4}-[0-9]{4,6}|[0-9]{5,6}\/[A-Z])$/i,
    // Code Établissement UEI (Unité Éducative d'Immatriculation) : ex UEI-NIA-EP-0012
    CODE_UEI: /^UEI-[A-Z]{3}-[A-Z]{2,4}-[0-9]{3,5}$/i,
    // Numéro Téléphone Niger : +227 XX XX XX XX ou 8 chiffres commençant par 9, 8, 7 ou 2
    TELEPHONE_NIGER: /^(\+227\s?)?[2789][0-9](\s?[0-9]{2}){3}$/,
    // Email institutionnel ou valide
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  };

  /**
   * Évalue la qualité d'une fiche Élève
   */
  static evaluerQualiteEleve(donnees: Record<string, any>): RapportQualiteDonnee {
    const criteres: CritereQualiteDetail[] = [];

    // 1. Complétude
    const hasNom = Boolean(donnees.nom && String(donnees.nom).trim().length >= 2);
    criteres.push({
      code: 'ELEVE_COMP_NOM',
      nom: 'Nom de famille présent',
      pilier: 'COMPLETUDE',
      poids: 15,
      estConforme: hasNom,
      message: hasNom ? 'Nom d\'état civil conforme' : 'Nom manquant ou trop court',
      recommandation: hasNom ? undefined : 'Saisir le nom officiel figurant sur l\'acte de naissance'
    });

    const hasPrenom = Boolean(donnees.prenom && String(donnees.prenom).trim().length >= 2);
    criteres.push({
      code: 'ELEVE_COMP_PRENOM',
      nom: 'Prénom(s) présent',
      pilier: 'COMPLETUDE',
      poids: 15,
      estConforme: hasPrenom,
      message: hasPrenom ? 'Prénom d\'état civil conforme' : 'Prénom manquant',
      recommandation: hasPrenom ? undefined : 'Saisir tous les prénoms de l\'élève'
    });

    const hasTuteur = Boolean(donnees.nomTuteur && String(donnees.nomTuteur).trim().length >= 3);
    criteres.push({
      code: 'ELEVE_COMP_TUTEUR',
      nom: 'Filiation et Tuteur légal',
      pilier: 'COMPLETUDE',
      poids: 10,
      estConforme: hasTuteur,
      message: hasTuteur ? 'Tuteur légal déclaré' : 'Filiation du tuteur obligatoire (Art. 1.9)',
      recommandation: 'Indiquer le nom du père, de la mère ou du tuteur légal'
    });

    // 2. Conformité Formats Républicains
    const ineVal = String(donnees.idEleveNational || donnees.npi || donnees.ine || '').trim();
    const ineConforme = this.REGEX_PATTERNS.INE.test(ineVal);
    criteres.push({
      code: 'ELEVE_CONF_INE',
      nom: 'Format Identifiant National Élève (INE)',
      pilier: 'CONFORMITE',
      poids: 25,
      estConforme: ineConforme,
      message: ineConforme 
        ? `INE conforme au standard républicain (${ineVal})` 
        : `Format invalide (${ineVal || 'vide'}). Requis: NER-AAAA-XXXXXX (ex: NER-2026-001844)`,
      recommandation: 'Générer ou saisir un INE selon la nomenclature officielle NER-[Année]-[Numéro]'
    });

    const contactVal = String(donnees.contactTuteur || donnees.telephone || '').trim();
    const contactConforme = !contactVal || this.REGEX_PATTERNS.TELEPHONE_NIGER.test(contactVal);
    criteres.push({
      code: 'ELEVE_CONF_CONTACT',
      nom: 'Format Contact Téléphonique Niger',
      pilier: 'CONFORMITE',
      poids: 10,
      estConforme: contactConforme,
      message: contactConforme ? 'Format téléphonique valide' : 'Format téléphonique non conforme au réseau Niger (+227)',
      recommandation: 'Exemple: +227 96 12 34 56 ou 90123456'
    });

    // 3. Base Légale Obligatoire
    const baseLegaleId = donnees.baseLegaleId || donnees.baseLegaleActeId;
    const baseLegaleRes = LegalRuleEngine.validerBaseLegale(baseLegaleId);
    criteres.push({
      code: 'ELEVE_BASE_LEGALE',
      nom: 'Base Légale Déconcentrée (Art. 1.7)',
      pilier: 'BASE_LEGALE',
      poids: 15,
      estConforme: baseLegaleRes.estValide,
      message: baseLegaleRes.estValide 
        ? `Base légale rattachée : ${baseLegaleRes.texte?.refTexte || baseLegaleId}` 
        : `Non-conformité légale : ${baseLegaleRes.message}`,
      recommandation: 'Sélectionner un arrêté d\'inscription ou décret scolaire officiel'
    });

    // 4. Exactitude & Fraîcheur
    const dateNaiss = donnees.dateNaissance;
    const dateNaissValide = Boolean(dateNaiss && new Date(dateNaiss).getFullYear() >= 1995 && new Date(dateNaiss) < new Date());
    criteres.push({
      code: 'ELEVE_EXACT_DATE',
      nom: 'Date de naissance plausible',
      pilier: 'EXACTITUDE',
      poids: 10,
      estConforme: dateNaissValide,
      message: dateNaissValide ? 'Date de naissance valide' : 'Date de naissance absente ou incohérente',
      recommandation: 'Vérifier la date exacte d\'après le jugement supplétif ou l\'acte de naissance'
    });

    return this.calculerRapport(criteres);
  }

  /**
   * Évalue la qualité d'une fiche Agent / Enseignant
   */
  static evaluerQualiteAgent(donnees: Record<string, any>): RapportQualiteDonnee {
    const criteres: CritereQualiteDetail[] = [];

    // Complétude
    const hasNomPrenom = Boolean(donnees.nom && donnees.prenom);
    criteres.push({
      code: 'AGENT_COMP_IDENTITE',
      nom: 'Identité Civile Complète',
      pilier: 'COMPLETUDE',
      poids: 20,
      estConforme: hasNomPrenom,
      message: hasNomPrenom ? 'Nom et prénom présents' : 'Nom ou prénom manquant'
    });

    const hasAffectation = Boolean(donnees.structureId || donnees.structureNom);
    criteres.push({
      code: 'AGENT_COMP_STRUCTURE',
      nom: 'Structure de rattachement administratif',
      pilier: 'COMPLETUDE',
      poids: 15,
      estConforme: hasAffectation,
      message: hasAffectation ? 'Structure assignée' : 'Aucun établissement ou service rattaché'
    });

    // Conformité Formats
    const matVal = String(donnees.matricule || '').trim();
    const matConforme = this.REGEX_PATTERNS.MATRICULE.test(matVal);
    criteres.push({
      code: 'AGENT_CONF_MATRICULE',
      nom: 'Format Matricule Fonction Publique',
      pilier: 'CONFORMITE',
      poids: 25,
      estConforme: matConforme,
      message: matConforme 
        ? `Matricule conforme (${matVal})` 
        : `Matricule non conforme (${matVal || 'vide'}). Requis: AAA-XXXXX (ex: ENS-99412) ou XXXXX/A`,
      recommandation: 'Saisir le matricule de la solde ou du fichier général de la Fonction Publique'
    });

    const hasRoleSI = Boolean(donnees.roleSI && String(donnees.roleSI).startsWith('ROLE_'));
    criteres.push({
      code: 'AGENT_CONF_ROLE',
      nom: 'Habilitation & Rôle SI Officiel',
      pilier: 'CONFORMITE',
      poids: 15,
      estConforme: hasRoleSI,
      message: hasRoleSI ? `Rôle attribué : ${donnees.roleSI}` : 'Rôle système non attribué'
    });

    // Base Légale
    const baseLegaleId = donnees.baseLegaleId || donnees.baseLegaleNominationId;
    const baseLegaleRes = LegalRuleEngine.validerBaseLegale(baseLegaleId);
    criteres.push({
      code: 'AGENT_BASE_LEGALE',
      nom: 'Arrêté d\'Affectation / Nomination (Art. 1.7)',
      pilier: 'BASE_LEGALE',
      poids: 15,
      estConforme: baseLegaleRes.estValide,
      message: baseLegaleRes.estValide 
        ? `Acte de nomination rattaché : ${baseLegaleRes.texte?.refTexte || baseLegaleId}` 
        : 'Arrêté d\'affectation requis pour valider le personnel',
      recommandation: 'Associer l\'arrêté ministériel ou la décision DREN d\'affectation'
    });

    // Exactitude
    const datePrise = donnees.datePriseFonction;
    const datePriseValide = Boolean(datePrise && !isNaN(Date.parse(datePrise)));
    criteres.push({
      code: 'AGENT_EXACT_PRISE',
      nom: 'Date de prise de fonction effective',
      pilier: 'EXACTITUDE',
      poids: 10,
      estConforme: datePriseValide,
      message: datePriseValide ? 'Date d\'installation conforme' : 'Date de prise de fonction requise'
    });

    return this.calculerRapport(criteres);
  }

  /**
   * Évalue la qualité d'une Structure / Établissement
   */
  static evaluerQualiteStructure(donnees: Record<string, any>): RapportQualiteDonnee {
    const criteres: CritereQualiteDetail[] = [];

    // Complétude
    const hasNom = Boolean(donnees.nom && String(donnees.nom).trim().length >= 3);
    criteres.push({
      code: 'STR_COMP_NOM',
      nom: 'Dénomination officielle',
      pilier: 'COMPLETUDE',
      poids: 20,
      estConforme: hasNom,
      message: hasNom ? 'Dénomination présente' : 'Nom de l\'établissement manquant'
    });

    const hasGeoloc = Boolean(donnees.region && (donnees.commune || donnees.departement));
    criteres.push({
      code: 'STR_COMP_TERRITOIRE',
      nom: 'Ancrage Territorial (Région, Dép, Commune)',
      pilier: 'COMPLETUDE',
      poids: 15,
      estConforme: hasGeoloc,
      message: hasGeoloc ? 'Ancrage géographique complet' : 'Région ou commune manquante'
    });

    // Conformité
    const codeUEI = String(donnees.codeStructure || donnees.codeUEI || '').trim();
    const codeConforme = this.REGEX_PATTERNS.CODE_UEI.test(codeUEI);
    criteres.push({
      code: 'STR_CONF_UEI',
      nom: 'Code Unique UEI (Nomenclature MEN)',
      pilier: 'CONFORMITE',
      poids: 25,
      estConforme: codeConforme,
      message: codeConforme 
        ? `Code UEI conforme (${codeUEI})` 
        : `Code UEI non conforme (${codeUEI || 'vide'}). Requis: UEI-[REG]-[TYPE]-[NUM] (ex: UEI-NIA-EP-0012)`,
      recommandation: 'Appliquer la nomenclature UEI-Région-Type-Numéro'
    });

    // Base Légale
    const baseLegaleId = donnees.baseLegaleId;
    const baseLegaleRes = LegalRuleEngine.validerBaseLegale(baseLegaleId);
    criteres.push({
      code: 'STR_BASE_LEGALE',
      nom: 'Arrêté d\'Ouverture Officielle',
      pilier: 'BASE_LEGALE',
      poids: 25,
      estConforme: baseLegaleRes.estValide,
      message: baseLegaleRes.estValide 
        ? `Acte d'ouverture rattaché : ${baseLegaleRes.texte?.refTexte || baseLegaleId}` 
        : 'Tout établissement doit être rattaché à son arrêté ministériel d\'ouverture',
      recommandation: 'Indiquer l\'arrêté portant création et ouverture de l\'école'
    });

    // Exactitude
    const hasGPS = Boolean(donnees.gpsCoordonnees && donnees.gpsCoordonnees.lat && donnees.gpsCoordonnees.lng);
    criteres.push({
      code: 'STR_EXACT_GPS',
      nom: 'Géolocalisation GPS',
      pilier: 'EXACTITUDE',
      poids: 15,
      estConforme: hasGPS,
      message: hasGPS ? 'Coordonnées GPS enregistrées' : 'Coordonnées GPS recommandées pour la carte scolaire'
    });

    return this.calculerRapport(criteres);
  }

  /**
   * Évaluation générique pour tout formulaire
   */
  static evaluerQualiteGenerique(
    champs: Array<{ nom: string; valeur: any; requis?: boolean; regex?: RegExp; label: string }>,
    baseLegaleId?: string
  ): RapportQualiteDonnee {
    const criteres: CritereQualiteDetail[] = [];

    // 1. Analyse des champs
    champs.forEach((champ, idx) => {
      const isPresent = champ.valeur !== undefined && champ.valeur !== null && String(champ.valeur).trim() !== '';
      
      if (champ.requis) {
        criteres.push({
          code: `GEN_COMP_${idx}`,
          nom: `Champ obligatoire : ${champ.label}`,
          pilier: 'COMPLETUDE',
          poids: 10,
          estConforme: isPresent,
          message: isPresent ? 'Champ renseigné' : `Le champ "${champ.label}" est obligatoire`,
          recommandation: isPresent ? undefined : `Compléter impérativement "${champ.label}"`
        });
      }

      if (champ.regex && isPresent) {
        const matchesRegex = champ.regex.test(String(champ.valeur));
        criteres.push({
          code: `GEN_CONF_${idx}`,
          nom: `Format conforme : ${champ.label}`,
          pilier: 'CONFORMITE',
          poids: 15,
          estConforme: matchesRegex,
          message: matchesRegex ? 'Format validé' : `Format non conforme pour "${champ.label}"`,
          recommandation: matchesRegex ? undefined : `Vérifier la syntaxe du champ "${champ.label}"`
        });
      }
    });

    // 2. Base Légale
    if (baseLegaleId !== undefined) {
      const baseLegaleRes = LegalRuleEngine.validerBaseLegale(baseLegaleId);
      criteres.push({
        code: 'GEN_BASE_LEGALE',
        nom: 'Base Légale Républicaine (Art. 1.7)',
        pilier: 'BASE_LEGALE',
        poids: 25,
        estConforme: baseLegaleRes.estValide,
        message: baseLegaleRes.estValide 
          ? `Base légale valide : ${baseLegaleRes.texte?.refTexte || baseLegaleId}` 
          : `Base légale non conforme : ${baseLegaleRes.message}`,
        recommandation: 'Associer un décret ou arrêté républicain en vigueur'
      });
    }

    return this.calculerRapport(criteres);
  }

  /**
   * Synthétise les critères en un rapport consolidé
   */
  private static calculerRapport(criteres: CritereQualiteDetail[]): RapportQualiteDonnee {
    const totalPoids = criteres.reduce((acc, c) => acc + c.poids, 0);
    const totalPoidsConforme = criteres.reduce((acc, c) => c.estConforme ? acc + c.poids : acc, 0);
    const scoreGlobal = totalPoids > 0 ? Math.round((totalPoidsConforme / totalPoids) * 100) : 100;

    const calculPilier = (p: 'COMPLETUDE' | 'CONFORMITE' | 'BASE_LEGALE' | 'EXACTITUDE') => {
      const sousCriteres = criteres.filter(c => c.pilier === p);
      if (sousCriteres.length === 0) return 100;
      const sousPoids = sousCriteres.reduce((acc, c) => acc + c.poids, 0);
      const sousConforme = sousCriteres.reduce((acc, c) => c.estConforme ? acc + c.poids : acc, 0);
      return Math.round((sousConforme / sousPoids) * 100);
    };

    const scoresPiliers = {
      completude: calculPilier('COMPLETUDE'),
      conformite: calculPilier('CONFORMITE'),
      baseLegale: calculPilier('BASE_LEGALE'),
      exactitude: calculPilier('EXACTITUDE')
    };

    const anomaliesBloquantes: string[] = [];
    const recommandations: string[] = [];

    criteres.forEach(c => {
      if (!c.estConforme) {
        if (c.pilier === 'BASE_LEGALE' || c.poids >= 20) {
          anomaliesBloquantes.push(c.message);
        }
        if (c.recommandation) {
          recommandations.push(c.recommandation);
        }
      }
    });

    let statut: 'EXCELLENT' | 'ACCEPTABLE' | 'NON_CONFORME_BLOQUANT' = 'EXCELLENT';
    if (scoreGlobal < 75 || anomaliesBloquantes.length > 0) {
      statut = 'NON_CONFORME_BLOQUANT';
    } else if (scoreGlobal < 90) {
      statut = 'ACCEPTABLE';
    }

    return {
      scoreGlobal,
      statut,
      scoresPiliers,
      estValidePourProduction: scoreGlobal >= 75 && anomaliesBloquantes.length === 0,
      criteres,
      anomaliesBloquantes,
      recommandations
    };
  }
}
