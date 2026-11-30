/**
 * SIGEA-MEN Niger - Moteur de Gouvernance de la Donnée & Délégation d'Autorité
 * Conforme au principe de souveraineté des actes :
 * Règle 1 : « Une information ne peut être modifiée que par son créateur »
 * Règle 2 : « Le créateur peut déléguer l'autorisation de modification ou de validation à son équipe »
 * Enregistrement inaltérable WORM et traçabilité SHA-256
 */

import { 
  DelegationAutorisation, 
  DataRecordOwnership, 
  SIGEAUser, 
  PerimetreDelegation, 
  TypePouvoirDelegue 
} from '../types/sigea';
import { AuditLogger } from './auditLogger';

export interface VerificationDroitResult {
  autorise: boolean;
  typeDroit: 'CREATEUR_ORIGINAL' | 'DELEGATAIRE_HABILITE' | 'SUPERVISEUR_SOUVERAIN' | 'REFUS_PATERNITE';
  message: string;
  delegationActive?: DelegationAutorisation;
}

export class DelegationEngine {
  // Registre en mémoire des délégations officielles
  private static delegations: DelegationAutorisation[] = [
    {
      id: 'DEL-2026-001',
      createurId: 'USER-001', // Ministre
      createurNom: 'Dr. Amadou Boubacar',
      createurRole: 'ROLE_MINISTRE',
      delegataireId: 'USER-002', // Secrétaire Général
      delegataireNom: 'Mme Fatouma Oumarou',
      delegataireRole: 'ROLE_SG',
      delegataireMatricule: 'MAT-99401',
      typePouvoir: 'COMPLETE',
      perimetre: 'TOUT',
      motif: 'Intérim et suppléance en matière de signature et de modification des actes administratifs',
      baseLegale: 'Arrêté N° 0116/MEN/SG - Délégation de signature souveraine',
      dateDebut: '2026-09-01T00:00:00Z',
      dateFin: '2026-12-31T23:59:59Z',
      statut: 'ACTIF',
      dateCreation: '2026-09-01T08:30:00Z',
      empreinteWormSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
    },
    {
      id: 'DEL-2026-002',
      createurId: 'USER-003', // DREN Maradi
      createurNom: 'Ibrahim Moussa',
      createurRole: 'ROLE_DREN',
      delegataireId: 'USER-006', // Inspecteur ICEP
      delegataireNom: 'Mahamadou Harouna',
      delegataireRole: 'ROLE_ICEP',
      delegataireMatricule: 'MAT-78104',
      typePouvoir: 'VALIDATION',
      perimetre: 'INSPECTIONS',
      motif: 'Délégation de validation des fiches de visite et notations pédagogiques de proximité',
      baseLegale: 'Note de service DREN/MAR N° 45/2026',
      dateDebut: '2026-09-15T00:00:00Z',
      dateFin: '2026-10-31T23:59:59Z',
      statut: 'ACTIF',
      dateCreation: '2026-09-15T10:00:00Z',
      empreinteWormSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    },
    {
      id: 'DEL-2026-003',
      createurId: 'USER-004', // Directeur Primaire
      createurNom: 'Aïssata Garba',
      createurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
      delegataireId: 'USER-005', // Enseignant Adjoint
      delegataireNom: 'Ousmane Issoufou',
      delegataireRole: 'ROLE_ENSEIGNANT',
      delegataireMatricule: 'MAT-65412',
      typePouvoir: 'MODIFICATION',
      perimetre: 'SCOLARITE',
      motif: 'Délégation de saisie et mise à jour du registre journalier de présence des élèves',
      baseLegale: 'Délégation d\'établissement Article 1.8 CCT',
      dateDebut: '2026-09-20T00:00:00Z',
      dateFin: '2026-11-15T23:59:59Z',
      statut: 'ACTIF',
      dateCreation: '2026-09-20T07:45:00Z',
      empreinteWormSha256: 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0'
    }
  ];

  /**
   * Vérifie formellement si l'utilisateur courant a le droit de modifier une donnée
   */
  static verifierDroitModification(
    user: SIGEAUser,
    record: DataRecordOwnership,
    perimetre: PerimetreDelegation = 'TOUT',
    actionRequise: 'MODIFICATION' | 'VALIDATION' = 'MODIFICATION'
  ): VerificationDroitResult {
    // 1. Règle souveraine : Le créateur lui-même est toujours habilité
    if (user.id === record.createurId || user.login === record.createurId) {
      return {
        autorise: true,
        typeDroit: 'CREATEUR_ORIGINAL',
        message: `Modification autorisée : Vous êtes le créateur originel de cet enregistrement (Paternité souveraine).`
      };
    }

    // 2. Prérogative supérieure légale (Ministre ou Secrétaire Général)
    if (user.role === 'ROLE_MINISTRE' || user.role === 'ROLE_SG') {
      return {
        autorise: true,
        typeDroit: 'SUPERVISEUR_SOUVERAIN',
        message: `Modification autorisée par prérogative hiérarchique supérieure (${user.roleLibelle}).`
      };
    }

    // 3. Vérification des délégations d'autorité actives accordées par le créateur
    const now = new Date().toISOString();
    const delegation = this.delegations.find(d => {
      const matchCreateur = d.createurId === record.createurId;
      const matchDelegataire = d.delegataireId === user.id || d.delegataireRole === user.role;
      const matchStatut = d.statut === 'ACTIF';
      const matchDates = d.dateDebut <= now && d.dateFin >= now;
      const matchPerimetre = d.perimetre === 'TOUT' || d.perimetre === perimetre;
      const matchPouvoir = d.typePouvoir === 'COMPLETE' || d.typePouvoir === actionRequise;

      return matchCreateur && matchDelegataire && matchStatut && matchDates && matchPerimetre && matchPouvoir;
    });

    if (delegation) {
      return {
        autorise: true,
        typeDroit: 'DELEGATAIRE_HABILITE',
        message: `Modification autorisée au nom de ${delegation.createurNom} (Délégation active N° ${delegation.id}).`,
        delegationActive: delegation
      };
    }

    // 4. Refus strict : Paternité souveraine non respectée
    return {
      autorise: false,
      typeDroit: 'REFUS_PATERNITE',
      message: `Accès Refusé : Cette donnée a été créée souverainement par ${record.createurNom} (${record.createurRole}). Seul son créateur ou un membre de son équipe bénéficiant d'une délégation formelle peut la modifier.`
    };
  }

  /**
   * Création d'une nouvelle délégation d'autorité formelle
   */
  static async octroyerDelegation(params: {
    createur: SIGEAUser;
    delegataireId: string;
    delegataireNom: string;
    delegataireRole: any;
    delegataireMatricule?: string;
    typePouvoir: TypePouvoirDelegue;
    perimetre: PerimetreDelegation;
    motif: string;
    baseLegale?: string;
    dateDebut: string;
    dateFin: string;
  }): Promise<DelegationAutorisation> {
    const id = `DEL-${new Date().getFullYear()}-${String(this.delegations.length + 1).padStart(3, '0')}`;
    const dateCreation = new Date().toISOString();
    
    // Hash WORM de non-répudiation
    const empreinteWormSha256 = Array.from(
      new Uint8Array(
        await crypto.subtle.digest(
          'SHA-256', 
          new TextEncoder().encode(`${id}-${params.createur.id}-${params.delegataireId}-${dateCreation}`)
        )
      )
    ).map(b => b.toString(16).padStart(2, '0')).join('');

    const nouvelleDelegation: DelegationAutorisation = {
      id,
      createurId: params.createur.id,
      createurNom: `${params.createur.prenom} ${params.createur.nom}`,
      createurRole: params.createur.role,
      delegataireId: params.delegataireId,
      delegataireNom: params.delegataireNom,
      delegataireRole: params.delegataireRole,
      delegataireMatricule: params.delegataireMatricule || 'MAT-NON-SPECIFIE',
      typePouvoir: params.typePouvoir,
      perimetre: params.perimetre,
      motif: params.motif,
      baseLegale: params.baseLegale || 'Arrêté de délégation de signature et de gestion',
      dateDebut: params.dateDebut,
      dateFin: params.dateFin,
      statut: 'ACTIF',
      dateCreation,
      empreinteWormSha256
    };

    this.delegations.unshift(nouvelleDelegation);

    // Journalisation WORM inaltérable
    await AuditLogger.log({
      login: params.createur.login,
      role: params.createur.role,
      action: 'OCTROI_DELEGATION_AUTORITE_EQUIPE',
      entite: 'DELEGATION_ADMINISTRATIVE',
      entiteId: id,
      donneesApres: JSON.stringify({
        delegataire: params.delegataireNom,
        pouvoir: params.typePouvoir,
        perimetre: params.perimetre,
        motif: params.motif
      }),
      statut: 'SUCCES'
    });

    return nouvelleDelegation;
  }

  /**
   * Révocation immédiate d'une délégation
   */
  static async revoquerDelegation(id: string, user: SIGEAUser, motif = 'Révocation souveraine par le mandant'): Promise<boolean> {
    const delegation = this.delegations.find(d => d.id === id);
    if (!delegation) return false;

    // Seul le créateur ou la haute autorité peut révoquer
    if (delegation.createurId !== user.id && user.role !== 'ROLE_MINISTRE' && user.role !== 'ROLE_SG') {
      return false;
    }

    delegation.statut = 'REVOQUE';

    await AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'REVOCATION_DELEGATION_AUTORITE',
      entite: 'DELEGATION_ADMINISTRATIVE',
      entiteId: id,
      donneesApres: JSON.stringify({ motif, dateRevocation: new Date().toISOString() }),
      statut: 'SUCCES'
    });

    return true;
  }

  /**
   * Délégations accordées par un utilisateur (en tant que créateur)
   */
  static getDelegationsAccordees(userId: string): DelegationAutorisation[] {
    return this.delegations.filter(d => d.createurId === userId);
  }

  /**
   * Délégations reçues par un utilisateur (en tant que membre d'équipe)
   */
  static getDelegationsRecues(userId: string, role?: string): DelegationAutorisation[] {
    return this.delegations.filter(d => 
      (d.delegataireId === userId || (role && d.delegataireRole === role)) && 
      d.statut === 'ACTIF'
    );
  }

  /**
   * Liste complète des délégations enregistrées
   */
  static getToutesDelegations(): DelegationAutorisation[] {
    return this.delegations;
  }
}
