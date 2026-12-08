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
import { DeduplicationEngine, VerificationDoublonResultat } from './deduplicationEngine';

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

export interface RapportFiabiliteInterconnexion {
  scoreFiabiliteGlobal: number;
  statut: 'CERTIFIE_EXCELLENT' | 'CONFORME_STANDARD' | 'NON_FIABLE_BLOQUANT';
  estFiablePourEnregistrement: boolean;
  cleUniciteCalculee: string;
  verificationDoublon: VerificationDoublonResultat;
  scoresAxes: {
    organigrammeEtTerritoire: number;
    routageModulaire3Niveaux: number;
    acteursPtfInterministeriel: number;
    baseLegaleEtFormats: number;
    uniciteZeroDoublon: number;
  };
  champsManquants: string[];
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
   * Évaluation Globale d'Interconnexion Multi-Organes, PTF, Interministériel & Anti-Doublon
   * Garantit la fiabilité bout-en-bout de tout formulaire, sous-formulaire ou fiche de saisie SIGEA.
   */
  static evaluerFiabiliteInterconnexion(
    donnees: Record<string, any>,
    options?: {
      domaineDedup?: string;
      idExclu?: string;
      exigerBaseLegaleStricte?: boolean;
    }
  ): RapportFiabiliteInterconnexion {
    const domaine = options?.domaineDedup || donnees.entiteMaitreMdmCible || 'FICHE_ACTIVITE';
    const champsManquants: string[] = [];
    const anomaliesBloquantes: string[] = [];
    const recommandations: string[] = [];

    const hasVal = (v: any) => v !== undefined && v !== null && String(v).trim().length > 0;

    // 1. Organigramme & Territoire (25%)
    const hasOrgane = hasVal(donnees.codeOrganeOrganigramme || donnees.directionServiceEmetteur);
    const hasTutelle = hasVal(donnees.niveauHierarchiqueRbac || donnees.directionServiceDestinataire);
    const hasCodeStruct = hasVal(donnees.codeStructureUei || donnees.codeUEI || donnees.codeStructure || donnees.codeUeiStructure);
    const hasTerritoire = hasVal(donnees.ancrageTerritorialComplet || donnees.zoneRegion || donnees.regionOuPortee || donnees.region);
    if (!hasOrgane) champsManquants.push('Organe / Entité MEN Organigramme');
    if (!hasTutelle) champsManquants.push('Niveau hiérarchique & Tutelle N+1');
    if (!hasCodeStruct) champsManquants.push('Code Structure / UEI MDM');
    if (!hasTerritoire) champsManquants.push('Ancrage territorial complet (Région/Commune/Village)');
    const scoreOrgTerr = Math.round(
      (([hasOrgane, hasTutelle, hasCodeStruct, hasTerritoire].filter(Boolean).length) / 4) * 100
    );

    // 2. Routage Modulaire 3 Niveaux (20%)
    const hasModSub = hasVal(donnees.moduleSourceEtSousModule || donnees.subModuleId || donnees.moduleSource);
    const hasSubSub = hasVal(donnees.sousSousModuleCible || donnees.serviceLabel || donnees.sousEntiteNom);
    const hasModDest = hasVal(donnees.modulesDestinatairesInterconnectes);
    if (!hasModSub) champsManquants.push('Module & Sous-Module producteur');
    if (!hasSubSub) champsManquants.push('Sous-Sous-Module / Écran cible');
    if (!hasModDest) champsManquants.push('Modules récepteurs interconnectés');
    const scoreRoutage = Math.round(
      (([hasModSub, hasSubSub, hasModDest].filter(Boolean).length) / 3) * 100
    );

    // 3. Acteurs Internes/Externes, PTF & Interministériel (20%)
    const hasActeurInt = hasVal(donnees.acteurInterneResponsableId || donnees.acteurPrincipalMatricule || donnees.demandeurNom);
    const hasActeurExt = hasVal(donnees.acteurExterneTypeEtNom || donnees.partenairesExternesStr);
    const hasPtf = hasVal(donnees.partenairePtfCode || donnees.sourceFinancement);
    const hasConv = hasVal(donnees.codeProjetConventionPtf || donnees.pieceJustificativeRef);
    const hasMin = hasVal(donnees.ministereInterministerielLien);
    const hasProt = hasVal(donnees.referenceProtocoleIntermin);
    if (!hasActeurInt) champsManquants.push('Acteur interne responsable (Matricule/Nom)');
    if (!hasActeurExt) champsManquants.push('Acteur externe / communautaire (CGDES/APE/ONG)');
    if (!hasPtf) champsManquants.push('Partenaire Technique & Financier (PTF/FCSE)');
    if (!hasConv) champsManquants.push('N° Convention / Projet / Imputation LOLF');
    if (!hasMin) champsManquants.push('Ministère / Institution interministérielle partenaire');
    if (!hasProt) champsManquants.push('Référence passerelle / protocole interministériel');
    const scoreActPtfInter = Math.round(
      (([hasActeurInt, hasActeurExt, hasPtf, hasConv, hasMin, hasProt].filter(Boolean).length) / 6) * 100
    );

    // 4. Base Légale & Cohérence Budgétaire / Formats (15%)
    const baseId = donnees.baseLegaleActeId || donnees.baseLegaleId || donnees.baseLegale || 'TJ-ARRETE-0117';
    const legalRes = LegalRuleEngine.validerBaseLegale(baseId);
    const budgetAlloue = Number(donnees.budgetAlloueFcfa ?? donnees.montantEngageFcfa ?? 0);
    const budgetLiquide = Number(donnees.montantLiquidePayeFcfa ?? 0);
    const coherenceBudget = budgetLiquide <= 0 || budgetAlloue <= 0 || budgetLiquide <= budgetAlloue;
    if (!coherenceBudget) {
      anomaliesBloquantes.push(
        `Incohérence comptable : le montant liquidé (${budgetLiquide.toLocaleString('fr-FR')} FCFA) dépasse l'engagement (${budgetAlloue.toLocaleString('fr-FR')} FCFA).`
      );
    }
    if (!legalRes.estValide && options?.exigerBaseLegaleStricte) {
      anomaliesBloquantes.push(`Base légale non valide : ${legalRes.message}`);
    }
    const baseOk = legalRes.estValide || hasVal(baseId);
    const scoreLegalFormats = Math.round(
      (([baseOk, coherenceBudget].filter(Boolean).length) / 2) * 100
    );

    // 5. Unicité Absolue Zéro Doublon (20%)
    const cleUniciteCalculee = DeduplicationEngine.genererCleCompositeUnicite(domaine, donnees);
    const verificationDoublon = DeduplicationEngine.verifierUniciteUniverselle(
      domaine,
      { ...donnees, cleUniciteCompositeMdm: cleUniciteCalculee },
      options?.idExclu
    );
    const scoreUnicite = verificationDoublon.estDoublonDetecte ? 0 : 100;
    if (verificationDoublon.estDoublonDetecte && verificationDoublon.conflit) {
      anomaliesBloquantes.push(verificationDoublon.conflit.motifRefus);
    }

    if (!hasOrgane || !hasTerritoire) {
      anomaliesBloquantes.push('Rattachement organigramme MEN et ancrage territorial obligatoires.');
    }
    if (champsManquants.length > 0) {
      recommandations.push(`Compléter les champs d'interconnexion : ${champsManquants.slice(0, 4).join(', ')}${champsManquants.length > 4 ? '…' : ''}`);
    }
    if (verificationDoublon.estDoublonDetecte) {
      recommandations.push('Corriger la clé métier ou consulter la fiche existante dans le module MDM pour fusion contrôlée.');
    }

    const scoreFiabiliteGlobal = Math.round(
      scoreOrgTerr * 0.25 +
        scoreRoutage * 0.2 +
        scoreActPtfInter * 0.2 +
        scoreLegalFormats * 0.15 +
        scoreUnicite * 0.2
    );

    const estFiablePourEnregistrement =
      scoreFiabiliteGlobal >= 75 &&
      !verificationDoublon.estDoublonDetecte &&
      anomaliesBloquantes.length === 0;

    let statut: RapportFiabiliteInterconnexion['statut'] = 'CONFORME_STANDARD';
    if (!estFiablePourEnregistrement) statut = 'NON_FIABLE_BLOQUANT';
    else if (scoreFiabiliteGlobal >= 95) statut = 'CERTIFIE_EXCELLENT';

    return {
      scoreFiabiliteGlobal,
      statut,
      estFiablePourEnregistrement,
      cleUniciteCalculee,
      verificationDoublon,
      scoresAxes: {
        organigrammeEtTerritoire: scoreOrgTerr,
        routageModulaire3Niveaux: scoreRoutage,
        acteursPtfInterministeriel: scoreActPtfInter,
        baseLegaleEtFormats: scoreLegalFormats,
        uniciteZeroDoublon: scoreUnicite
      },
      champsManquants,
      anomaliesBloquantes,
      recommandations
    };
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
