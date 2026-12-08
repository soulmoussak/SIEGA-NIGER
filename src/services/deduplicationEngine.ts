/**
 * SIGEA-MEN Niger - Moteur Centralisé de Déduplication & Règle Absolue « Zéro Doublon »
 * Conforme au Cahier des Charges Technique V5.0 (Titre IX.1.1 & Règle Fondamentale 1.6)
 * 
 * Aucune information redondante, aucun doublon d'élève, d'agent, d'établissement ou de document
 * n'est autorisé dans les bases républicaines.
 */

import { MDMEntityCode } from '../types/sigea';

export interface ConflitDoublon {
  idExistant: string;
  identifiantPrincipal: string; // Ex: INE, Matricule, Code UEI, Réf Acte
  nomComplet: string;
  details: string;
  structureOuLieu: string;
  dateReference?: string;
  tauxSimilarite: number; // 0 à 100%
  typeCollision: 'IDENTIFIANT_EXACT' | 'HOMONYME_ETAT_CIVIL' | 'HOMONYME_LOCAL' | 'SIMILARITE_PHONETIQUE';
  niveauGravite: 'BLOQUANT_STRICT' | 'ARBITRAGE_REQUIS';
  motifRefus: string;
}

export interface VerificationDoublonResultat {
  estDoublonDetecte: boolean;
  scoreCollisionMax: number;
  conflit?: ConflitDoublon;
  recommandationAction: 'AUTORISER_CREATION' | 'BLOQUER_CREATION' | 'SOUMETTRE_ARBITRAGE';
  messageSecurite: string;
}

export type UniversalDedupDomain =
  | MDMEntityCode
  | 'REF_ELEVE'
  | 'REF_AGENT'
  | 'REF_ENSEIGNANT'
  | 'REF_ETABLISSEMENT'
  | 'REF_STRUCTURE'
  | 'CONVENTION_PTF'
  | 'FICHE_ACTIVITE'
  | 'DOSSIER_INTERMINISTERIEL'
  | 'FORMULAIRE_MAITRE'
  | 'EPORTAIL_CAMOS'
  | 'DOCUMENT_ACTE'
  | string;

export interface UniversalRecordFingerprint {
  id: string;
  domain: string;
  cleComposite: string;
  identifiantMetier: string;
  titreOuNom: string;
  organeOuStructure: string;
  periodeOuDate: string;
  region: string;
  createdAt: string;
}

const STORAGE_UNIV_INDEX = 'sigea_dedup_universal_index_v1';

function safeReadUniversalIndex(): UniversalRecordFingerprint[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_UNIV_INDEX);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch {
    // Fallback mémoire silencieux (SSR / tsx)
  }
  return [];
}

function safeWriteUniversalIndex(list: UniversalRecordFingerprint[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_UNIV_INDEX, JSON.stringify(list.slice(0, 500)));
    }
  } catch {
    // Ignorer si quota ou SSR
  }
}

export class DeduplicationEngine {
  // Registre universel multi-domaines initialisé avec les empreintes de référence
  private static registresUniversels: UniversalRecordFingerprint[] = [
    {
      id: 'UNIV-PTF-001',
      domain: 'CONVENTION_PTF',
      cleComposite: 'CONVENTION_PTF|FCSE|CONV-DPPP-ONG-01|TILLABERI|2026',
      identifiantMetier: 'CONV-DPPP-ONG-01',
      titreOuNom: 'Convention DPPP / ONG Appui Cantines & Salles 63m² Tillabéri',
      organeOuStructure: 'DPPP · DREN Tillabéri',
      periodeOuDate: '2026',
      region: 'Tillabéri',
      createdAt: '2026-09-15T08:00:00Z'
    },
    {
      id: 'UNIV-ACT-001',
      domain: 'FICHE_ACTIVITE',
      cleComposite: 'FICHE_ACTIVITE|DASHBOARD|DASH_KPI|SG|NATIONAL|2026-Q4',
      identifiantMetier: 'ACT-DASH-2026-001',
      titreOuNom: 'Consolidation mensuelle des performances DREN & déclenchement plan de remédiation',
      organeOuStructure: 'Secrétariat Général (SG)',
      periodeOuDate: '2026-Q4',
      region: 'National (8 DREN)',
      createdAt: '2026-09-20T09:00:00Z'
    },
    {
      id: 'UNIV-INT-001',
      domain: 'DOSSIER_INTERMINISTERIEL',
      cleComposite: 'DOSSIER_INTERMINISTERIEL|MASPFPE|TRF-SOC-2026-001|DIFFA',
      identifiantMetier: 'TRF-SOC-2026-001',
      titreOuNom: 'Transfert Interministériel Action Sociale Élèves PDI Bosso',
      organeOuStructure: 'MEN / MASPFPE Diffa',
      periodeOuDate: '2026-09',
      region: 'Diffa',
      createdAt: '2026-09-22T10:30:00Z'
    },
    {
      id: 'UNIV-EP-001',
      domain: 'EPORTAIL_CAMOS',
      cleComposite: 'EPORTAIL_CAMOS|SYS-MJCAS|MJCAS-CPJ|DECEMBRE 2026 (T4)|NATIONAL',
      identifiantMetier: 'EP-CAMOS-2026-0001',
      titreOuNom: 'Déclaration e-Portail Maisons des Jeunes & FENASSCO',
      organeOuStructure: 'MJCAS · Direction Jeunesse',
      periodeOuDate: 'Décembre 2026 (T4)',
      region: 'National',
      createdAt: '2026-10-01T11:00:00Z'
    }
  ];

  private static totalDoublonsBloquesSession = 0;

  // Référentiel National Consolidé des Élèves (Simulation du Registre National MDM 4.3M)
  private static registresEleves: Array<{
    id: string;
    ine: string;
    nom: string;
    prenom: string;
    dateNaissance: string;
    lieuNaissance: string;
    etablissement: string;
    commune: string;
  }> = [
    { id: 'ELV-001', ine: 'NER-2016-001844', nom: 'Salifou', prenom: 'Ousmane', dateNaissance: '2016-01-05', lieuNaissance: 'Say', etablissement: 'EP Say 1', commune: 'Say' },
    { id: 'ELV-002', ine: 'NER-2015-009211', nom: 'Amina', prenom: 'Moussa', dateNaissance: '2015-08-12', lieuNaissance: 'Maradi', etablissement: 'EP Château 1', commune: 'Niamey 1' },
    { id: 'ELV-003', ine: 'NER-2017-003450', nom: 'Abdoulaye', prenom: 'Harouna', dateNaissance: '2017-03-22', lieuNaissance: 'Niamey', etablissement: 'EP Château 1', commune: 'Niamey 1' },
    { id: 'ELV-004', ine: 'NER-2016-007812', nom: 'Fatima', prenom: 'Garba', dateNaissance: '2016-11-14', lieuNaissance: 'Zinder', etablissement: 'EP Birni Zinder', commune: 'Zinder 1' },
    { id: 'ELV-005', ine: 'NER-2014-012890', nom: 'Ibrahim', prenom: 'Souley', dateNaissance: '2014-06-30', lieuNaissance: 'Tahoua', etablissement: 'CEG Tahoua 2', commune: 'Tahoua' }
  ];

  // Référentiel National des Agents & Enseignants (Simulation Fichier Général MEN)
  private static registresAgents: Array<{
    id: string;
    matricule: string;
    nom: string;
    prenom: string;
    structure: string;
    telephone?: string;
  }> = [
    { id: 'AGT-001', matricule: 'ENS-99412', nom: 'Seyni', prenom: 'Aminata', structure: 'École Primaire Château 1', telephone: '+227 96 12 34 56' },
    { id: 'AGT-002', matricule: 'AGT-84729', nom: 'Dan Kande', prenom: 'Ibrahim', structure: 'DREN Maradi', telephone: '+227 90 22 44 66' },
    { id: 'AGT-003', matricule: 'MAT-99401', nom: 'Oumarou', prenom: 'Fatouma', structure: 'Secrétariat Général MEN', telephone: '+227 92 33 55 77' },
    { id: 'AGT-004', matricule: 'MAT-78104', nom: 'Harouna', prenom: 'Mahamadou', structure: 'Inspection ICEP Maradi Sud', telephone: '+227 89 44 66 88' },
    { id: 'AGT-005', matricule: 'ENS-65412', nom: 'Issoufou', prenom: 'Ousmane', structure: 'École Primaire Château 1', telephone: '+227 91 55 77 99' }
  ];

  // Référentiel des Établissements & Structures
  private static registresStructures: Array<{
    id: string;
    codeUEI: string;
    nom: string;
    region: string;
    commune: string;
  }> = [
    { id: 'STR-001', codeUEI: 'UEI-NIA-EP-0012', nom: 'École Primaire Château 1', region: 'Niamey', commune: 'Niamey 1' },
    { id: 'STR-002', codeUEI: 'UEI-MAR-CEG-0042', nom: 'CEG Madarounfa', region: 'Maradi', commune: 'Madarounfa' },
    { id: 'STR-003', codeUEI: 'UEI-ZIN-EP-0105', nom: 'École Primaire Mirriah', region: 'Zinder', commune: 'Mirriah' },
    { id: 'STR-004', codeUEI: 'UEI-TAH-LYC-0008', nom: 'Lycée Agabba Tahoua', region: 'Tahoua', commune: 'Tahoua 1' }
  ];

  /**
   * Distance de Levenshtein normalisée (0 à 1)
   */
  private static distanceLevenshtein(s1: string, s2: string): number {
    const a = s1.toLowerCase().trim();
    const b = s2.toLowerCase().trim();
    if (a === b) return 1.0;
    if (a.length === 0 || b.length === 0) return 0.0;

    const matrix: number[][] = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    const dist = matrix[b.length][a.length];
    const maxLen = Math.max(a.length, b.length);
    return Math.max(0, 1 - dist / maxLen);
  }

  /**
   * Normalisation phonétique simplifiée pour l'Afrique de l'Ouest / Niger
   */
  private static normaliserPhonetique(str: string): string {
    return str
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/^(m\.|mme|elhadj|hadjia|cheick|dr|maitre)\s+/i, '')
      .replace(/ph/g, 'f')
      .replace(/th/g, 't')
      .replace(/ck/g, 'k')
      .replace(/ou/g, 'u')
      .replace(/dj/g, 'j')
      .replace(/tch/g, 'c')
      .replace(/y/g, 'i')
      .replace(/[^a-z0-9]/g, '');
  }

  private static normSegment(val: unknown): string {
    return String(val ?? '')
      .trim()
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '_');
  }

  /**
   * Génère une clé composite déterministe d'unicité MDM pour n'importe quel formulaire SIGEA
   */
  static genererCleCompositeUnicite(domaine: UniversalDedupDomain, donnees: Record<string, any>): string {
    const dom = this.normSegment(domaine || 'FICHE_SIGEA');
    const mod = this.normSegment(donnees.moduleId || donnees.moduleSource || donnees.systemeId || 'SIGEA');
    const sub = this.normSegment(donnees.subModuleId || donnees.sousEntiteId || donnees.codeOrganeOrganigramme || 'GEN');
    const structure = this.normSegment(
      donnees.codeStructureUei ||
        donnees.codeUEI ||
        donnees.codeStructure ||
        donnees.regionOuPortee ||
        donnees.zoneRegion ||
        donnees.region ||
        'NAT'
    );
    const periode = this.normSegment(
      donnees.periodeCouverte ||
        donnees.periodeReportingOfficielle ||
        donnees.sessionOuExerciceJuridique ||
        donnees.dateSoumission ||
        donnees.dateDebut ||
        new Date().toISOString().slice(0, 7)
    );
    const metierId = this.normSegment(
      donnees.cleUniciteCompositeMdm && !String(donnees.cleUniciteCompositeMdm).includes('AUTO')
        ? donnees.cleUniciteCompositeMdm
        : donnees.idEleveNational ||
            donnees.idEleveNationalOuNim ||
            donnees.npi ||
            donnees.ine ||
            donnees.matricule ||
            donnees.matriculeFonctionPublique ||
            donnees.codeProjetConventionPtf ||
            donnees.referenceAccordOuAssemblee ||
            donnees.referenceActeOuPvSigne ||
            donnees.referencePieceComptableOuBl ||
            donnees.referenceProtocoleIntermin ||
            donnees.reference ||
            donnees.titre ||
            donnees.objet ||
            donnees.nom ||
            'ITEM'
    );

    if (donnees.cleUniciteCompositeMdm && String(donnees.cleUniciteCompositeMdm).includes('|')) {
      return String(donnees.cleUniciteCompositeMdm).trim().toUpperCase();
    }
    return `${dom}|${mod}|${sub}|${structure}|${periode}|${metierId}`;
  }

  /**
   * VÉRIFICATION D'UNICITÉ EN TEMPS RÉEL (ZÉRO DOUBLONS) — Référentiels Cœur Élèves / Agents / Structures
   */
  static verifierUnicite(
    entiteCode: MDMEntityCode | string,
    donnees: Record<string, any>,
    idExclu?: string
  ): VerificationDoublonResultat {
    // 1. CONTRÔLE ÉLÈVE
    if (entiteCode === 'REF_ELEVE') {
      const ineSaisi = String(donnees.idEleveNational || donnees.idEleveNationalOuNim || donnees.npi || donnees.ine || '')
        .trim()
        .toUpperCase();
      const nomSaisi = String(donnees.nom || '').trim();
      const prenomSaisi = String(donnees.prenom || '').trim();
      const dateNaissSaisie = String(donnees.dateNaissance || '').trim();

      if (ineSaisi) {
        const matchINE = this.registresEleves.find(e => e.ine.toUpperCase() === ineSaisi && e.id !== idExclu);
        if (matchINE) {
          this.totalDoublonsBloquesSession += 1;
          return {
            estDoublonDetecte: true,
            scoreCollisionMax: 100,
            conflit: {
              idExistant: matchINE.id,
              identifiantPrincipal: matchINE.ine,
              nomComplet: `${matchINE.prenom} ${matchINE.nom}`,
              details: `Date de naissance: ${matchINE.dateNaissance} à ${matchINE.lieuNaissance}`,
              structureOuLieu: `${matchINE.etablissement} (${matchINE.commune})`,
              dateReference: matchINE.dateNaissance,
              tauxSimilarite: 100,
              typeCollision: 'IDENTIFIANT_EXACT',
              niveauGravite: 'BLOQUANT_STRICT',
              motifRefus: `Collision d'INE : L'identifiant ${ineSaisi} appartient déjà à l'élève ${matchINE.prenom} ${matchINE.nom}. Tout doublon est strictement prohibé (CCT Règle 1.6).`
            },
            recommandationAction: 'BLOQUER_CREATION',
            messageSecurite: `Élève déjà enregistré sous le matricule national ${ineSaisi}. Modification bloquée.`
          };
        }
      }

      if (nomSaisi && prenomSaisi && dateNaissSaisie) {
        for (const elv of this.registresEleves) {
          if (elv.id === idExclu) continue;

          const simNom = this.distanceLevenshtein(elv.nom, nomSaisi);
          const simPrenom = this.distanceLevenshtein(elv.prenom, prenomSaisi);
          const phonNomMatch = this.normaliserPhonetique(elv.nom) === this.normaliserPhonetique(nomSaisi);
          const phonPrenomMatch = this.normaliserPhonetique(elv.prenom) === this.normaliserPhonetique(prenomSaisi);
          const dateMatch = elv.dateNaissance === dateNaissSaisie;

          if (dateMatch && ((simNom >= 0.85 && simPrenom >= 0.85) || (phonNomMatch && phonPrenomMatch))) {
            this.totalDoublonsBloquesSession += 1;
            const scoreSim = Math.round(((simNom + simPrenom) / 2) * 100);
            return {
              estDoublonDetecte: true,
              scoreCollisionMax: scoreSim,
              conflit: {
                idExistant: elv.id,
                identifiantPrincipal: elv.ine,
                nomComplet: `${elv.prenom} ${elv.nom}`,
                details: `Même état civil : Né(e) le ${elv.dateNaissance} à ${elv.lieuNaissance}`,
                structureOuLieu: `${elv.etablissement} (${elv.commune})`,
                dateReference: elv.dateNaissance,
                tauxSimilarite: scoreSim,
                typeCollision: 'HOMONYME_ETAT_CIVIL',
                niveauGravite: scoreSim >= 95 ? 'BLOQUANT_STRICT' : 'ARBITRAGE_REQUIS',
                motifRefus: `Homonymie d'état civil détectée (${scoreSim}% de concordance) avec l'élève ${elv.prenom} ${elv.nom} (INE: ${elv.ine}).`
              },
              recommandationAction: scoreSim >= 95 ? 'BLOQUER_CREATION' : 'SOUMETTRE_ARBITRAGE',
              messageSecurite: `Un élève correspondant au même état civil et date de naissance existe déjà dans le registre MDM.`
            };
          }
        }
      }
    }

    // 2. CONTRÔLE AGENT & ENSEIGNANT
    if (entiteCode === 'REF_AGENT' || entiteCode === 'REF_ENSEIGNANT') {
      const matriculeSaisi = String(donnees.matricule || donnees.matriculeFonctionPublique || '')
        .trim()
        .toUpperCase();
      const nomSaisi = String(donnees.nom || '').trim();
      const prenomSaisi = String(donnees.prenom || '').trim();

      if (matriculeSaisi) {
        const matchMat = this.registresAgents.find(a => a.matricule.toUpperCase() === matriculeSaisi && a.id !== idExclu);
        if (matchMat) {
          this.totalDoublonsBloquesSession += 1;
          return {
            estDoublonDetecte: true,
            scoreCollisionMax: 100,
            conflit: {
              idExistant: matchMat.id,
              identifiantPrincipal: matchMat.matricule,
              nomComplet: `${matchMat.prenom} ${matchMat.nom}`,
              details: `Affectation actuelle: ${matchMat.structure}`,
              structureOuLieu: matchMat.structure,
              tauxSimilarite: 100,
              typeCollision: 'IDENTIFIANT_EXACT',
              niveauGravite: 'BLOQUANT_STRICT',
              motifRefus: `Matricule Fonction Publique en doublon : Le matricule ${matriculeSaisi} est déjà affecté à ${matchMat.prenom} ${matchMat.nom}.`
            },
            recommandationAction: 'BLOQUER_CREATION',
            messageSecurite: `Conflit d'unicité : Matricule déjà attribué.`
          };
        }
      }

      if (nomSaisi && prenomSaisi && donnees.structureNom) {
        for (const agt of this.registresAgents) {
          if (agt.id === idExclu) continue;
          const simNom = this.distanceLevenshtein(agt.nom, nomSaisi);
          const simPrenom = this.distanceLevenshtein(agt.prenom, prenomSaisi);
          if (simNom >= 0.9 && simPrenom >= 0.9 && agt.structure.toLowerCase() === String(donnees.structureNom).toLowerCase()) {
            this.totalDoublonsBloquesSession += 1;
            return {
              estDoublonDetecte: true,
              scoreCollisionMax: 95,
              conflit: {
                idExistant: agt.id,
                identifiantPrincipal: agt.matricule,
                nomComplet: `${agt.prenom} ${agt.nom}`,
                details: `En poste dans la même structure (${agt.structure})`,
                structureOuLieu: agt.structure,
                tauxSimilarite: 95,
                typeCollision: 'HOMONYME_LOCAL',
                niveauGravite: 'BLOQUANT_STRICT',
                motifRefus: `Doublon d'agent : Un agent portant le même nom (${agt.prenom} ${agt.nom}) est déjà en poste dans cet établissement.`
              },
              recommandationAction: 'BLOQUER_CREATION',
              messageSecurite: `Agent déjà présent dans la structure sélectionnée.`
            };
          }
        }
      }
    }

    // 3. CONTRÔLE ÉTABLISSEMENT / STRUCTURE
    if (entiteCode === 'REF_ETABLISSEMENT' || entiteCode === 'REF_STRUCTURE') {
      const codeUEISaisi = String(donnees.codeStructure || donnees.codeStructureUei || donnees.codeUEI || '')
        .trim()
        .toUpperCase();
      const nomSaisi = String(donnees.nom || '').trim();
      const regionSaisie = String(donnees.region || '').trim();

      if (codeUEISaisi) {
        const matchUEI = this.registresStructures.find(s => s.codeUEI.toUpperCase() === codeUEISaisi && s.id !== idExclu);
        if (matchUEI) {
          this.totalDoublonsBloquesSession += 1;
          return {
            estDoublonDetecte: true,
            scoreCollisionMax: 100,
            conflit: {
              idExistant: matchUEI.id,
              identifiantPrincipal: matchUEI.codeUEI,
              nomComplet: matchUEI.nom,
              details: `Région: ${matchUEI.region} - Commune: ${matchUEI.commune}`,
              structureOuLieu: `${matchUEI.commune} (${matchUEI.region})`,
              tauxSimilarite: 100,
              typeCollision: 'IDENTIFIANT_EXACT',
              niveauGravite: 'BLOQUANT_STRICT',
              motifRefus: `Collision de Code UEI : Le code ${codeUEISaisi} est déjà l'immatriculation officielle de ${matchUEI.nom}.`
            },
            recommandationAction: 'BLOQUER_CREATION',
            messageSecurite: `Code UEI déjà existant dans le référentiel des établissements.`
          };
        }
      }

      if (nomSaisi && regionSaisie) {
        for (const str of this.registresStructures) {
          if (str.id === idExclu) continue;
          const simNom = this.distanceLevenshtein(str.nom, nomSaisi);
          if (simNom >= 0.88 && str.region.toLowerCase() === regionSaisie.toLowerCase()) {
            this.totalDoublonsBloquesSession += 1;
            return {
              estDoublonDetecte: true,
              scoreCollisionMax: Math.round(simNom * 100),
              conflit: {
                idExistant: str.id,
                identifiantPrincipal: str.codeUEI,
                nomComplet: str.nom,
                details: `Établissement existant dans la même région : ${str.region}`,
                structureOuLieu: `${str.commune} (${str.region})`,
                tauxSimilarite: Math.round(simNom * 100),
                typeCollision: 'HOMONYME_LOCAL',
                niveauGravite: 'ARBITRAGE_REQUIS',
                motifRefus: `Homonymie d'établissement dans la région de ${regionSaisie} : ${str.nom} existe déjà avec le code ${str.codeUEI}.`
              },
              recommandationAction: 'SOUMETTRE_ARBITRAGE',
              messageSecurite: `Risque d'homonymie d'établissement dans la même région administrative.`
            };
          }
        }
      }
    }

    return {
      estDoublonDetecte: false,
      scoreCollisionMax: 0,
      recommandationAction: 'AUTORISER_CREATION',
      messageSecurite: 'Intégrité républicaine validée : Aucun doublon détecté dans le registre MDM.'
    };
  }

  /**
   * VÉRIFICATION UNIVERSELLE MULTI-MODULES (Organigramme, Activités, PTF, Interministériel, e-Portail, Formulaires Maîtres)
   * Garantit « Zéro Doublon » sur l'ensemble des 80+ modules de SIGEA.
   */
  static verifierUniciteUniverselle(
    domaine: UniversalDedupDomain,
    donnees: Record<string, any>,
    idExclu?: string
  ): VerificationDoublonResultat {
    // D'abord vérifier les règles strictes cœur si applicable
    if (
      domaine === 'REF_ELEVE' ||
      domaine === 'REF_AGENT' ||
      domaine === 'REF_ENSEIGNANT' ||
      domaine === 'REF_ETABLISSEMENT' ||
      domaine === 'REF_STRUCTURE'
    ) {
      const baseRes = this.verifierUnicite(domaine, donnees, idExclu);
      if (baseRes.estDoublonDetecte) return baseRes;
    }

    const combinedPool = [...this.registresUniversels, ...safeReadUniversalIndex()];
    const cleCandidate = this.genererCleCompositeUnicite(domaine, donnees);
    const idMetierCandidate = this.normSegment(
      donnees.identifiantMetier ||
        donnees.referenceBordereau ||
        donnees.reference ||
        donnees.codeProjetConventionPtf ||
        donnees.referenceAccordOuAssemblee ||
        donnees.referenceActeOuPvSigne ||
        donnees.referencePieceComptableOuBl ||
        donnees.refActe ||
        donnees.refProjet ||
        donnees.numeroDossier ||
        ''
    );
    const titreCandidate = String(
      donnees.titre || donnees.objet || donnees.nomComplet || donnees.nom || ''
    ).trim();
    const periodeCandidate = this.normSegment(
      donnees.periodeCouverte ||
        donnees.periodeReportingOfficielle ||
        donnees.dateSoumission ||
        donnees.dateDebut ||
        ''
    );
    const regionCandidate = this.normSegment(
      donnees.regionOuPortee || donnees.zoneRegion || donnees.region || ''
    );
    const organeCandidate = this.normSegment(
      donnees.codeOrganeOrganigramme ||
        donnees.sousEntiteId ||
        donnees.directionServiceEmetteur ||
        donnees.structureNom ||
        ''
    );

    for (const item of combinedPool) {
      if (idExclu && item.id === idExclu) continue;

      // 1. Collision exacte sur clé composite MDM
      if (item.cleComposite === cleCandidate) {
        this.totalDoublonsBloquesSession += 1;
        return {
          estDoublonDetecte: true,
          scoreCollisionMax: 100,
          conflit: {
            idExistant: item.id,
            identifiantPrincipal: item.identifiantMetier,
            nomComplet: item.titreOuNom,
            details: `Clé composite identique : ${item.cleComposite} (Période : ${item.periodeOuDate})`,
            structureOuLieu: `${item.organeOuStructure} (${item.region})`,
            dateReference: item.periodeOuDate,
            tauxSimilarite: 100,
            typeCollision: 'IDENTIFIANT_EXACT',
            niveauGravite: 'BLOQUANT_STRICT',
            motifRefus: `Doublon bloqué (Règle 1.6 Zéro Doublon) : Un enregistrement identique « ${item.titreOuNom} » existe déjà sous la clé ${item.cleComposite}.`
          },
          recommandationAction: 'BLOQUER_CREATION',
          messageSecurite: `Doublon détecté sur la clé composite MDM (${item.identifiantMetier}).`
        };
      }

      // 2. Collision exacte sur référence métier non générique (Convention PTF, Réf Acte, Mandat, Protocole)
      if (
        idMetierCandidate &&
        idMetierCandidate.length >= 4 &&
        !idMetierCandidate.startsWith('ITEM') &&
        !idMetierCandidate.startsWith('NON_') &&
        !idMetierCandidate.startsWith('INTERNE') &&
        this.normSegment(item.identifiantMetier) === idMetierCandidate &&
        item.domain === domaine
      ) {
        this.totalDoublonsBloquesSession += 1;
        return {
          estDoublonDetecte: true,
          scoreCollisionMax: 100,
          conflit: {
            idExistant: item.id,
            identifiantPrincipal: item.identifiantMetier,
            nomComplet: item.titreOuNom,
            details: `Référence métier déjà enregistrée dans ${item.domain}`,
            structureOuLieu: `${item.organeOuStructure} (${item.region})`,
            dateReference: item.periodeOuDate,
            tauxSimilarite: 100,
            typeCollision: 'IDENTIFIANT_EXACT',
            niveauGravite: 'BLOQUANT_STRICT',
            motifRefus: `Doublon de référence métier : La référence ${item.identifiantMetier} est déjà utilisée par « ${item.titreOuNom} ».`
          },
          recommandationAction: 'BLOQUER_CREATION',
          messageSecurite: `Référence ${item.identifiantMetier} déjà présente dans le registre MDM.`
        };
      }

      // 3. Similarité sémantique/phonétique élevée (>= 88%) dans le même domaine, même région et même organe/période
      if (titreCandidate.length >= 8 && item.domain === domaine) {
        const simTitre = this.distanceLevenshtein(item.titreOuNom, titreCandidate);
        const sameRegion = !regionCandidate || !item.region || this.normSegment(item.region) === regionCandidate;
        const samePeriodOrOrgan =
          (periodeCandidate && this.normSegment(item.periodeOuDate) === periodeCandidate) ||
          (organeCandidate && this.normSegment(item.organeOuStructure).includes(organeCandidate));

        if (simTitre >= 0.88 && sameRegion && samePeriodOrOrgan) {
          this.totalDoublonsBloquesSession += 1;
          const pct = Math.round(simTitre * 100);
          return {
            estDoublonDetecte: true,
            scoreCollisionMax: pct,
            conflit: {
              idExistant: item.id,
              identifiantPrincipal: item.identifiantMetier,
              nomComplet: item.titreOuNom,
              details: `Similitude de ${pct}% sur le même périmètre (${item.region} · ${item.periodeOuDate})`,
              structureOuLieu: `${item.organeOuStructure} (${item.region})`,
              dateReference: item.periodeOuDate,
              tauxSimilarite: pct,
              typeCollision: 'SIMILARITE_PHONETIQUE',
              niveauGravite: pct >= 95 ? 'BLOQUANT_STRICT' : 'ARBITRAGE_REQUIS',
              motifRefus: `Doublon potentiel détecté (${pct}% de similitude) avec « ${item.titreOuNom} » (${item.identifiantMetier}).`
            },
            recommandationAction: pct >= 95 ? 'BLOQUER_CREATION' : 'SOUMETTRE_ARBITRAGE',
            messageSecurite: `Risque de double saisie sur le même périmètre territorial et période.`
          };
        }
      }
    }

    return {
      estDoublonDetecte: false,
      scoreCollisionMax: 0,
      recommandationAction: 'AUTORISER_CREATION',
      messageSecurite: `Unicité MDM certifiée (Zéro Doublon) · Clé : ${cleCandidate}`
    };
  }

  /**
   * Enregistre l'empreinte unique d'une fiche validée dans l'index universel anti-doublon
   */
  static enregistrerEmpreinteUnique(
    domaine: UniversalDedupDomain,
    donnees: Record<string, any>
  ): UniversalRecordFingerprint {
    const cleComposite = this.genererCleCompositeUnicite(domaine, donnees);
    const fp: UniversalRecordFingerprint = {
      id: donnees.id || `UNIV-${Date.now().toString(36).toUpperCase()}`,
      domain: String(domaine),
      cleComposite,
      identifiantMetier: String(
        donnees.identifiantMetier ||
          donnees.reference ||
          donnees.referenceBordereau ||
          donnees.codeProjetConventionPtf ||
          donnees.idEleveNational ||
          donnees.matricule ||
          donnees.codeStructure ||
          donnees.id ||
          cleComposite
      ),
      titreOuNom: String(
        donnees.titre ||
          donnees.objet ||
          (donnees.nom && donnees.prenom ? `${donnees.prenom} ${donnees.nom}` : donnees.nom) ||
          donnees.sousEntiteNom ||
          'Enregistrement SIGEA'
      ),
      organeOuStructure: String(
        donnees.codeOrganeOrganigramme ||
          donnees.directionServiceEmetteur ||
          donnees.structureNom ||
          donnees.sousEntiteNom ||
          'MEN Niger'
      ),
      periodeOuDate: String(
        donnees.periodeCouverte ||
          donnees.periodeReportingOfficielle ||
          donnees.dateSoumission ||
          donnees.dateDebut ||
          new Date().toISOString().slice(0, 10)
      ),
      region: String(donnees.regionOuPortee || donnees.zoneRegion || donnees.region || 'National'),
      createdAt: new Date().toISOString()
    };

    const persisted = safeReadUniversalIndex().filter(x => x.cleComposite !== cleComposite);
    const nextPersisted = [fp, ...persisted];
    safeWriteUniversalIndex(nextPersisted);

    if (!this.registresUniversels.some(x => x.cleComposite === cleComposite)) {
      this.registresUniversels.unshift(fp);
    }

    return fp;
  }

  /**
   * Statistiques consolidées du moteur anti-doublon
   */
  static getRegistreUniciteStats() {
    const persisted = safeReadUniversalIndex();
    const totalEmpreintes =
      this.registresEleves.length +
      this.registresAgents.length +
      this.registresStructures.length +
      this.registresUniversels.length +
      persisted.length;
    return {
      totalEmpreintesIndexees: totalEmpreintes,
      empreintesUniverselles: this.registresUniversels.length + persisted.length,
      doublonsBloquesSession: this.totalDoublonsBloquesSession,
      tauxUniciteGaranti: 100
    };
  }

  /**
   * Enregistre un nouvel élément dans l'index mémoire pour garantir l'anti-doublon temps réel
   */
  static indexerNouvelElement(entiteCode: string, element: Record<string, any>) {
    if (entiteCode === 'REF_ELEVE') {
      this.registresEleves.unshift({
        id: element.id || `ELV-${Date.now()}`,
        ine:
          element.idEleveNational ||
          element.npi ||
          `NER-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
        nom: element.nom,
        prenom: element.prenom,
        dateNaissance: element.dateNaissance,
        lieuNaissance: element.lieuNaissance || 'Non spécifié',
        etablissement: element.etablissementNom || 'Établissement rattaché',
        commune: element.commune || 'Niamey'
      });
    } else if (entiteCode === 'REF_AGENT' || entiteCode === 'REF_ENSEIGNANT') {
      this.registresAgents.unshift({
        id: element.id || `AGT-${Date.now()}`,
        matricule: element.matricule,
        nom: element.nom,
        prenom: element.prenom,
        structure: element.structureNom || 'Structure rattachée',
        telephone: element.telephone
      });
    } else if (entiteCode === 'REF_ETABLISSEMENT' || entiteCode === 'REF_STRUCTURE') {
      this.registresStructures.unshift({
        id: element.id || `STR-${Date.now()}`,
        codeUEI: element.codeStructure || element.codeStructureUei || element.codeUEI,
        nom: element.nom,
        region: element.region || 'Niamey',
        commune: element.commune || 'Niamey 1'
      });
    }
    this.enregistrerEmpreinteUnique(entiteCode, element);
  }
}
