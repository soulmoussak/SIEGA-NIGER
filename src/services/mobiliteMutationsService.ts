/**
 * SIGEA-MEN Niger - Service Métier 'Direction de la Mobilité et des Mutations' (DMM)
 * Formulaires de demande de mutation, algorithme de calcul de barème / points de carrière,
 * cartographie des besoins en personnel par académie/région et simulation du mouvement national.
 */

export interface DemandeMutationEnseignant {
  id: string;
  matricule: string;
  nomComplet: string;
  corps: string;
  specialiteDiscipline: string;
  etablissementActuel: string;
  regionActuelle: string;
  anciennetePosteActuelAnnees: number;
  ancienneteGeneraleServiceAnnees: number;
  vœuxDestinations: { rang: number; region: string; etablissementPrefere?: string }[];
  motifPrincipal: 'RAPPROCHEMENT_CONJOINT' | 'RAISON_MEDICALE' | 'FIN_SEJOUR_ZONE_DIFFICILE' | 'CONVENANCE_PERSONNELLE';
  situationMatrimoniale: 'MARIE_AVEC_ENFANTS' | 'MARIE_SANS_ENFANT' | 'CELIBATAIRE';
  pointsBaremeCalcules: {
    pointsAncienneteService: number; // 2 pts / an
    pointsAnciennetePoste: number;   // 3 pts / an
    pointsZoneDifficile: number;     // 5 pts / an en zone rouge/enclavée
    pointsRapprochementConjoint: number; // 20 pts forfaitaires
    pointsChargeEnfants: number;     // 4 pts par enfant à charge
    pointsNotePedagogique: number;   // note / 20 * 2
    totalPoints: number;
  };
  statutDemande: 'SOUMISE' | 'VERIFIEE_DREN' | 'TRAITEE_ALGORITHME' | 'VALIDEE_CAP' | 'REJETEE';
  affectationProposee?: {
    region: string;
    etablissement: string;
    rangVoeuSatisfait: number;
  };
  dateDepot: string;
}

export interface BesoinPersonnelRegion {
  region: string;
  nombrePostesVacants: number;
  disciplinesPrioritaires: { discipline: string; vacants: number }[];
  tauxCouvertureBesoinsPct: number;
  postesPourvusParMutation: number;
  besoinRecrutementNouveau: number;
}

export class MobiliteMutationsService {
  private static STORAGE_MUTATIONS = 'sigea_dmm_demandes';

  private static demandesInitiales: DemandeMutationEnseignant[] = [
    {
      id: 'MUT-2026-001',
      matricule: 'ENS-07812-DF',
      nomComplet: 'Mahamane Sani Lawan',
      corps: 'Professeur de CES (PC)',
      specialiteDiscipline: 'Mathématiques',
      etablissementActuel: 'CES N\'Guigmi (Diffa)',
      regionActuelle: 'Diffa',
      anciennetePosteActuelAnnees: 4,
      ancienneteGeneraleServiceAnnees: 9,
      vœuxDestinations: [
        { rang: 1, region: 'Zinder', etablissementPrefere: 'Lycée Amadou Kouran Daga' },
        { rang: 2, region: 'Maradi' }
      ],
      motifPrincipal: 'FIN_SEJOUR_ZONE_DIFFICILE',
      situationMatrimoniale: 'MARIE_AVEC_ENFANTS',
      pointsBaremeCalcules: {
        pointsAncienneteService: 18,
        pointsAnciennetePoste: 12,
        pointsZoneDifficile: 20,
        pointsRapprochementConjoint: 0,
        pointsChargeEnfants: 12,
        pointsNotePedagogique: 34,
        totalPoints: 96
      },
      statutDemande: 'TRAITEE_ALGORITHME',
      affectationProposee: {
        region: 'Zinder',
        etablissement: 'Lycée Amadou Kouran Daga',
        rangVoeuSatisfait: 1
      },
      dateDepot: '2026-02-15'
    },
    {
      id: 'MUT-2026-002',
      matricule: 'ENS-09341-TIL',
      nomComplet: 'Mariama Seyni Diallo',
      corps: 'Professeur d\'Enseignement Secondaire (PES)',
      specialiteDiscipline: 'Sciences Physiques',
      etablissementActuel: 'Lycée de Téra (Tillabéri)',
      regionActuelle: 'Tillabéri',
      anciennetePosteActuelAnnees: 3,
      ancienneteGeneraleServiceAnnees: 6,
      vœuxDestinations: [
        { rang: 1, region: 'Niamey', etablissementPrefere: 'Lycée Kassaï' },
        { rang: 2, region: 'Dosso' }
      ],
      motifPrincipal: 'RAPPROCHEMENT_CONJOINT',
      situationMatrimoniale: 'MARIE_AVEC_ENFANTS',
      pointsBaremeCalcules: {
        pointsAncienneteService: 12,
        pointsAnciennetePoste: 9,
        pointsZoneDifficile: 15,
        pointsRapprochementConjoint: 20,
        pointsChargeEnfants: 8,
        pointsNotePedagogique: 32,
        totalPoints: 96
      },
      statutDemande: 'VALIDEE_CAP',
      affectationProposee: {
        region: 'Niamey',
        etablissement: 'Lycée Kassaï',
        rangVoeuSatisfait: 1
      },
      dateDepot: '2026-02-20'
    },
    {
      id: 'MUT-2026-003',
      matricule: 'ENS-12004-AGZ',
      nomComplet: 'Oumarou Ibrahim Assane',
      corps: 'Instituteur Titulaire (B2)',
      specialiteDiscipline: 'Enseignement Fondamental',
      etablissementActuel: 'École Centre Arlit',
      regionActuelle: 'Agadez',
      anciennetePosteActuelAnnees: 2,
      ancienneteGeneraleServiceAnnees: 4,
      vœuxDestinations: [
        { rang: 1, region: 'Tahoua' },
        { rang: 2, region: 'Maradi' }
      ],
      motifPrincipal: 'CONVENANCE_PERSONNELLE',
      situationMatrimoniale: 'CELIBATAIRE',
      pointsBaremeCalcules: {
        pointsAncienneteService: 8,
        pointsAnciennetePoste: 6,
        pointsZoneDifficile: 6,
        pointsRapprochementConjoint: 0,
        pointsChargeEnfants: 0,
        pointsNotePedagogique: 28,
        totalPoints: 48
      },
      statutDemande: 'SOUMISE',
      dateDepot: '2026-03-01'
    }
  ];

  public static getDemandes(): DemandeMutationEnseignant[] {
    const raw = localStorage.getItem(this.STORAGE_MUTATIONS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_MUTATIONS, JSON.stringify(this.demandesInitiales));
    return this.demandesInitiales;
  }

  public static calculerBareme(params: {
    ancienneteService: number;
    anciennetePoste: number;
    anneesZoneDifficile: number;
    motif: DemandeMutationEnseignant['motifPrincipal'];
    nbEnfants: number;
    notePedagogique: number;
  }) {
    const pService = params.ancienneteService * 2;
    const pPoste = params.anciennetePoste * 3;
    const pZone = params.anneesZoneDifficile * 5;
    const pConjoint = params.motif === 'RAPPROCHEMENT_CONJOINT' ? 20 : 0;
    const pEnfants = params.nbEnfants * 4;
    const pNote = Math.min(20, Math.max(0, params.notePedagogique)) * 2;
    const total = pService + pPoste + pZone + pConjoint + pEnfants + pNote;

    return {
      pointsAncienneteService: pService,
      pointsAnciennetePoste: pPoste,
      pointsZoneDifficile: pZone,
      pointsRapprochementConjoint: pConjoint,
      pointsChargeEnfants: pEnfants,
      pointsNotePedagogique: pNote,
      totalPoints: total
    };
  }

  public static soumettreDemande(demande: Omit<DemandeMutationEnseignant, 'id' | 'statutDemande' | 'dateDepot'>): DemandeMutationEnseignant {
    const list = this.getDemandes();
    const newId = `MUT-2026-${String(list.length + 1).padStart(3, '0')}`;
    const item: DemandeMutationEnseignant = {
      ...demande,
      id: newId,
      statutDemande: 'SOUMISE',
      dateDepot: new Date().toISOString().slice(0, 10)
    };
    list.unshift(item);
    localStorage.setItem(this.STORAGE_MUTATIONS, JSON.stringify(list));
    return item;
  }

  public static executerAlgorithmeAffectation(): { traites: number; affectes: number } {
    const list = this.getDemandes();
    // Trier par barème décroissant
    list.sort((a, b) => b.pointsBaremeCalcules.totalPoints - a.pointsBaremeCalcules.totalPoints);

    let affectes = 0;
    list.forEach(item => {
      if (item.statutDemande === 'SOUMISE' || item.statutDemande === 'VERIFIEE_DREN') {
        const v1 = item.vœuxDestinations[0];
        item.affectationProposee = {
          region: v1.region,
          etablissement: v1.etablissementPrefere || `Établissement du chef-lieu (${v1.region})`,
          rangVoeuSatisfait: 1
        };
        item.statutDemande = 'TRAITEE_ALGORITHME';
        affectes++;
      }
    });

    localStorage.setItem(this.STORAGE_MUTATIONS, JSON.stringify(list));
    return { traites: list.length, affectes };
  }

  public static getBesoinsParRegion(): BesoinPersonnelRegion[] {
    return [
      {
        region: 'Tillabéri',
        nombrePostesVacants: 340,
        disciplinesPrioritaires: [
          { discipline: 'Mathématiques', vacants: 85 },
          { discipline: 'Sciences Physiques', vacants: 65 },
          { discipline: 'Français', vacants: 70 }
        ],
        tauxCouvertureBesoinsPct: 68,
        postesPourvusParMutation: 42,
        besoinRecrutementNouveau: 298
      },
      {
        region: 'Diffa',
        nombrePostesVacants: 210,
        disciplinesPrioritaires: [
          { discipline: 'Primaire Fondamental', vacants: 120 },
          { discipline: 'Anglais', vacants: 30 }
        ],
        tauxCouvertureBesoinsPct: 62,
        postesPourvusParMutation: 18,
        besoinRecrutementNouveau: 192
      },
      {
        region: 'Tahoua',
        nombrePostesVacants: 480,
        disciplinesPrioritaires: [
          { discipline: 'Primaire Fondamental', vacants: 240 },
          { discipline: 'SVT', vacants: 60 }
        ],
        tauxCouvertureBesoinsPct: 74,
        postesPourvusParMutation: 65,
        besoinRecrutementNouveau: 415
      },
      {
        region: 'Maradi',
        nombrePostesVacants: 520,
        disciplinesPrioritaires: [
          { discipline: 'Primaire Fondamental', vacants: 310 },
          { discipline: 'Histoire-Géo', vacants: 45 }
        ],
        tauxCouvertureBesoinsPct: 79,
        postesPourvusParMutation: 88,
        besoinRecrutementNouveau: 432
      },
      {
        region: 'Zinder',
        nombrePostesVacants: 490,
        disciplinesPrioritaires: [
          { discipline: 'Primaire Fondamental', vacants: 290 },
          { discipline: 'Mathématiques', vacants: 55 }
        ],
        tauxCouvertureBesoinsPct: 76,
        postesPourvusParMutation: 72,
        besoinRecrutementNouveau: 418
      },
      {
        region: 'Niamey',
        nombrePostesVacants: 140,
        disciplinesPrioritaires: [
          { discipline: 'Philosophie', vacants: 22 },
          { discipline: 'Sciences Physiques', vacants: 35 }
        ],
        tauxCouvertureBesoinsPct: 91,
        postesPourvusParMutation: 95,
        besoinRecrutementNouveau: 45
      }
    ];
  }
}
