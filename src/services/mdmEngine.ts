import { MDMEntityCode, MDMEntityMeta, VerificationDeduplicationResult } from '../types/sigea';
import { MDM_ENTITIES_REGISTRY } from '../data/masterData';
import { DeduplicationEngine, UniversalDedupDomain } from './deduplicationEngine';

export interface DoublonCandidat {
  id: string;
  entiteCode: MDMEntityCode;
  identifiant1: string;
  nom1: string;
  identifiant2: string;
  nom2: string;
  tauxSimilarite: number;
  typeDetection: 'EXACT' | 'PHONETIQUE' | 'GPS_PROCHE' | 'DATE_ET_NOM';
  dateDetection: string;
  statut: 'DETECTE' | 'EN_ARBITRAGE' | 'FUSIONNE' | 'REJETE';
}

export interface RegleQualiteDonnee {
  id: string;
  champ: string;
  critere: string;
  poids: number;
  estObligatoire: boolean;
}

export class MDMEngine {
  private static doublonsMock: DoublonCandidat[] = [
    {
      id: 'DBL-001',
      entiteCode: 'REF_ELEVE',
      identifiant1: 'NER-DGE-2026-0001844',
      nom1: 'Salifou Ousmane (Né 2016-01-05 à Say)',
      identifiant2: 'NER-DGE-TEMP-99812',
      nom2: 'Salifou Ousmane (Né 2016-01-05 à Say)',
      tauxSimilarite: 98,
      typeDetection: 'EXACT',
      dateDetection: '2026-09-24T14:00:00Z',
      statut: 'EN_ARBITRAGE'
    },
    {
      id: 'DBL-002',
      entiteCode: 'REF_STRUCTURE',
      identifiant1: 'UEI-NIA-EP-0012',
      nom1: 'École Primaire Château 1',
      identifiant2: 'UEI-NIA-EP-0099',
      nom2: 'EP Château I Niamey',
      tauxSimilarite: 92,
      typeDetection: 'PHONETIQUE',
      dateDetection: '2026-09-21T09:30:00Z',
      statut: 'DETECTE'
    },
    {
      id: 'DBL-003',
      entiteCode: 'REF_AGENT',
      identifiant1: 'AGT-84729',
      nom1: 'Ibrahim Dan Kande (DREN Maradi)',
      identifiant2: 'AGT-84730',
      nom2: 'Ibrahim D. Kande (DREN Maradi)',
      tauxSimilarite: 94,
      typeDetection: 'PHONETIQUE',
      dateDetection: '2026-09-22T11:15:00Z',
      statut: 'DETECTE'
    }
  ];

  // Base de données référentielle existante pour la vérification anti-doublon en temps réel
  private static referenceElevesExistants = [
    { npi: 'NER-2016-001844', nom: 'Salifou', prenom: 'Ousmane', dateNaissance: '2016-01-05', lieuNaissance: 'Say' },
    { npi: 'NER-2015-009211', nom: 'Amina', prenom: 'Moussa', dateNaissance: '2015-08-12', lieuNaissance: 'Maradi' },
    { npi: 'NER-2017-003450', nom: 'Abdoulaye', prenom: 'Harouna', dateNaissance: '2017-03-22', lieuNaissance: 'Niamey' }
  ];

  private static referenceAgentsExistants = [
    { matricule: 'AGT-84729', nom: 'Dan Kande', prenom: 'Ibrahim', role: 'ROLE_ENSEIGNANT' },
    { matricule: 'MAT-99401', nom: 'Oumarou', prenom: 'Fatouma', role: 'ROLE_SG' },
    { matricule: 'MAT-78104', nom: 'Harouna', prenom: 'Mahamadou', role: 'ROLE_ICEP' }
  ];

  private static referenceStructuresExistantes = [
    { codeUEI: 'UEI-NIA-EP-0012', nom: 'École Primaire Château 1', region: 'Niamey', commune: 'Niamey 1' },
    { codeUEI: 'UEI-MAR-CEG-0042', nom: 'CEG Madarounfa', region: 'Maradi', commune: 'Madarounfa' },
    { codeUEI: 'UEI-ZIN-EP-0105', nom: 'École Primaire Mirriah', region: 'Zinder', commune: 'Mirriah' }
  ];

  static getEntitesMaitres(): MDMEntityMeta[] {
    return MDM_ENTITIES_REGISTRY;
  }

  static getDoublonsCandidats(): DoublonCandidat[] {
    return this.doublonsMock;
  }

  static resoudreDoublon(id: string, action: 'FUSIONNER' | 'REJETER', cibleId?: string): boolean {
    const d = this.doublonsMock.find(item => item.id === id);
    if (!d) return false;
    d.statut = action === 'FUSIONNER' ? 'FUSIONNE' : 'REJETE';
    return true;
  }

  /**
   * VÉRIFICATION ANTI-DOUBLON STRICTE EN TEMPS RÉEL (ZÉRO DOUBLONS)
   */
  static verifierDoublonTempsReel(
    entiteCode: MDMEntityCode, 
    donnees: Record<string, any>
  ): VerificationDeduplicationResult {
    if (entiteCode === 'REF_ELEVE') {
      const npiSaisi = String(donnees.idEleveNational || donnees.npi || '').trim().toUpperCase();
      const nomSaisi = String(donnees.nom || '').trim().toLowerCase();
      const prenomSaisi = String(donnees.prenom || '').trim().toLowerCase();
      const dateNaissSaisie = String(donnees.dateNaissance || '').trim();

      if (npiSaisi) {
        const collisionNpi = this.referenceElevesExistants.find(e => e.npi.toUpperCase() === npiSaisi);
        if (collisionNpi) {
          return {
            estDoublon: true,
            tauxSimilarite: 100,
            entiteCode,
            identifiantConflit: collisionNpi.npi,
            nomConflit: `${collisionNpi.prenom} ${collisionNpi.nom} (${collisionNpi.npi})`,
            message: `Collision d'Identifiant National (NPI) : L'identifiant ${npiSaisi} est déjà attribué à ${collisionNpi.prenom} ${collisionNpi.nom}.`,
            recommandation: 'BLOQUER_CREATION'
          };
        }
      }

      if (nomSaisi && prenomSaisi && dateNaissSaisie) {
        const collisionEtatCivil = this.referenceElevesExistants.find(e => 
          e.nom.toLowerCase() === nomSaisi &&
          e.prenom.toLowerCase() === prenomSaisi &&
          e.dateNaissance === dateNaissSaisie
        );

        if (collisionEtatCivil) {
          return {
            estDoublon: true,
            tauxSimilarite: 96,
            entiteCode,
            identifiantConflit: collisionEtatCivil.npi,
            nomConflit: `${collisionEtatCivil.prenom} ${collisionEtatCivil.nom} (Né le ${collisionEtatCivil.dateNaissance})`,
            message: `Doublon d'état civil détecté : Un élève avec la même identité (${nomSaisi.toUpperCase()} ${prenomSaisi}) et date de naissance (${dateNaissSaisie}) existe déjà sous le NPI ${collisionEtatCivil.npi}.`,
            recommandation: 'SOUMETTRE_ARBITRAGE'
          };
        }
      }
    }

    if (entiteCode === 'REF_AGENT' || entiteCode === 'REF_ENSEIGNANT') {
      const matriculeSaisi = String(donnees.matricule || '').trim().toUpperCase();
      if (matriculeSaisi) {
        const collisionAgent = this.referenceAgentsExistants.find(a => a.matricule.toUpperCase() === matriculeSaisi);
        if (collisionAgent) {
          return {
            estDoublon: true,
            tauxSimilarite: 100,
            entiteCode,
            identifiantConflit: collisionAgent.matricule,
            nomConflit: `${collisionAgent.prenom} ${collisionAgent.nom} (${collisionAgent.matricule})`,
            message: `Conflit de Matricule Fonction Publique : Le matricule ${matriculeSaisi} est déjà actif pour l'agent ${collisionAgent.prenom} ${collisionAgent.nom}.`,
            recommandation: 'BLOQUER_CREATION'
          };
        }
      }
    }

    if (entiteCode === 'REF_ETABLISSEMENT' || entiteCode === 'REF_STRUCTURE') {
      const codeUEISaisi = String(donnees.codeStructure || donnees.codeUEI || '').trim().toUpperCase();
      const nomEtabSaisi = String(donnees.nom || '').trim().toLowerCase();
      const regionSaisie = String(donnees.region || '').trim().toLowerCase();

      if (codeUEISaisi) {
        const collisionUEI = this.referenceStructuresExistantes.find(s => s.codeUEI.toUpperCase() === codeUEISaisi);
        if (collisionUEI) {
          return {
            estDoublon: true,
            tauxSimilarite: 100,
            entiteCode,
            identifiantConflit: collisionUEI.codeUEI,
            nomConflit: `${collisionUEI.nom} (${collisionUEI.codeUEI})`,
            message: `Collision d'Unité Éducative d'Immatriculation : Le code UEI ${codeUEISaisi} est déjà attribué à ${collisionUEI.nom}.`,
            recommandation: 'BLOQUER_CREATION'
          };
        }
      }

      if (nomEtabSaisi && regionSaisie) {
        const collisionNomRegion = this.referenceStructuresExistantes.find(s => 
          s.nom.toLowerCase() === nomEtabSaisi && s.region.toLowerCase() === regionSaisie
        );
        if (collisionNomRegion) {
          return {
            estDoublon: true,
            tauxSimilarite: 90,
            entiteCode,
            identifiantConflit: collisionNomRegion.codeUEI,
            nomConflit: `${collisionNomRegion.nom} (${collisionNomRegion.region})`,
            message: `Risque d'homonymie d'établissement : Une structure portant le même nom existe déjà dans la région de ${regionSaisie.toUpperCase()}.`,
            recommandation: 'SOUMETTRE_ARBITRAGE'
          };
        }
      }
    }

    return {
      estDoublon: false,
      tauxSimilarite: 0,
      entiteCode,
      message: 'Intégrité validée : Aucun doublon ni conflit d\'unicité détecté dans le registre MDM.',
      recommandation: 'VALIDE_SANS_CONFLIT'
    };
  }

  /**
   * Vérification universelle déléguée vers DeduplicationEngine pour toute fiche SIGEA
   */
  static verifierDoublonUniversel(domaine: UniversalDedupDomain, donnees: Record<string, any>) {
    return DeduplicationEngine.verifierUniciteUniverselle(domaine, donnees);
  }

  /**
   * Calcul du score de conformité global MDM selon les critères du CCT
   * (Complétude >= 95%, Exactitude >= 98%, Unicité 100%)
   */
  static getScoreGlobalMDM(): {
    score: number;
    completude: number;
    exactitude: number;
    unicite: number;
    empreintesIndexees: number;
    doublonsBloquesSession: number;
  } {
    const list = MDM_ENTITIES_REGISTRY;
    const total = list.length;
    const avgScore = list.reduce((acc, e) => acc + e.qualiteScore, 0) / total;
    const avgComp = list.reduce((acc, e) => acc + e.completudeScore, 0) / total;
    const avgExact = list.reduce((acc, e) => acc + e.exactitudeScore, 0) / total;
    const totalDoublons = list.reduce((acc, e) => acc + e.doublonsDetectes, 0);
    const uniciteRate = Math.max(0, 100 - totalDoublons * 0.2);
    const stats = DeduplicationEngine.getRegistreUniciteStats();

    return {
      score: Number(avgScore.toFixed(1)),
      completude: Number(avgComp.toFixed(1)),
      exactitude: Number(avgExact.toFixed(1)),
      unicite: Number(uniciteRate.toFixed(1)),
      empreintesIndexees: stats.totalEmpreintesIndexees,
      doublonsBloquesSession: stats.doublonsBloquesSession
    };
  }
}
