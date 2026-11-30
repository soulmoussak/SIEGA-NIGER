/**
 * SIGEA-MEN Niger - Données Régionales Consolidées de Santé Scolaire
 * Taux de Couverture Vaccinale (PEV) & Stocks de Médicaments d'Urgence par Région
 * Couvre les 8 régions du Niger : Agadez, Diffa, Dosso, Maradi, Niamey, Tahoua, Tillabéri, Zinder
 * Directives conjointes Ministère de l'Éducation Nationale (DNSS) et Ministère de la Santé Publique
 */

export type PeriodeSante = 'T1_2026_2027' | 'T3_2025_2026' | 'T2_2025_2026' | 'T1_2025_2026';

export interface RegionSanteIndicator {
  codeRegion: string;
  nomRegion: string;
  populationScolaire: number;
  totalEtablissements: number;
  // Taux de couverture vaccinale PEV global (%)
  tauxCouverturePEV: number;
  tauxCouvertureCible: number; // Objectif national: 90%
  // Détail par vaccin clé (%)
  couvertures: {
    bcg: number;
    pentavalent: number;
    polio: number;
    rougeoleRubeole: number;
    meningiteA: number;
    hpvFilles: number;
  };
  // Stocks d'urgence de médicaments (unités / boîtes)
  stocksMedicaments: {
    paracetamol: number; // Boîtes
    antiseptiqueBetadine: number; // Flacons
    bandesCompresses: number; // Paquets
    serumAntivenimeux: number; // Doses d'urgence (Très sensible)
    selsRehydratationSRO: number; // Sachets
    ctaAntipaludique: number; // Cures pédiatriques
  };
  totalStockUnites: number;
  joursCouvertureEstimes: number;
  // Contact officiel de l'autorité régionale
  directeurRegional: {
    nom: string;
    titre: string;
    email: string;
    telephone: string;
    csiReferentRegional: string;
  };
}

export interface AlerteStockSante {
  id: string;
  timestamp: string;
  codeRegion: string;
  nomRegion: string;
  typeMedicament: string;
  stockActuel: number;
  seuilCritique: number;
  joursRestants: number;
  declencheur: 'AUTOMATIQUE_SURVEILLANCE' | 'SIGNALEMENT_INSPECTION' | 'MEDECIN_CSI';
  statut: 'CRITIQUE_NON_TRAITEE' | 'NOTIFICATION_DREN_ENVOYEE' | 'ORDRE_ACHEMINEMENT_DRFM' | 'RESOLUE_REASSORTIE';
  observations: string;
  actionEntreprise?: string;
  dateNotificationEmail?: string;
}

export interface AnnotationGraphiqueSante {
  id: string;
  date: string;
  heure: string;
  codeRegion: string;
  nomRegion: string;
  indicateurCible: 'COUVERTURE_PEV' | 'STOCKS_MEDICAMENTS' | 'SERUM_ANTIVENIMEUX' | 'RETARDS_VACCINAUX';
  auteurNom: string;
  auteurRole: string;
  texte: string;
  niveauPriorite: 'INFO' | 'ATTENTION' | 'URGENCE_SANITAIRE';
  traitee: boolean;
}

// Données consolidées par période temporelle
export const SANTE_SCOLAIRE_REGIONS_PAR_PERIODE: Record<PeriodeSante, RegionSanteIndicator[]> = {
  // Période Actuelle : 1er Trimestre Année Scolaire 2026-2027
  'T1_2026_2027': [
    {
      codeRegion: 'RN-NIA',
      nomRegion: 'Niamey',
      populationScolaire: 412000,
      totalEtablissements: 640,
      tauxCouverturePEV: 94.2,
      tauxCouvertureCible: 90.0,
      couvertures: {
        bcg: 98.1,
        pentavalent: 95.4,
        polio: 96.0,
        rougeoleRubeole: 93.8,
        meningiteA: 97.2,
        hpvFilles: 84.5
      },
      stocksMedicaments: {
        paracetamol: 2450,
        antiseptiqueBetadine: 890,
        bandesCompresses: 1200,
        serumAntivenimeux: 45,
        selsRehydratationSRO: 1400,
        ctaAntipaludique: 980
      },
      totalStockUnites: 7005,
      joursCouvertureEstimes: 62,
      directeurRegional: {
        nom: 'Dr. Fatouma Maïga Dan Koulodo',
        titre: 'Directrice Régionale de l’Éducation Nationale (DREN Niamey)',
        email: 'dren.niamey@education.gouv.ne',
        telephone: '+227 20 73 24 15',
        csiReferentRegional: 'Centre Médicoscolaire Central de Niamey'
      }
    },
    {
      codeRegion: 'RN-MAR',
      nomRegion: 'Maradi',
      populationScolaire: 685000,
      totalEtablissements: 1120,
      tauxCouverturePEV: 88.5,
      tauxCouvertureCible: 90.0,
      couvertures: {
        bcg: 92.4,
        pentavalent: 89.2,
        polio: 90.1,
        rougeoleRubeole: 87.5,
        meningiteA: 91.0,
        hpvFilles: 75.8
      },
      stocksMedicaments: {
        paracetamol: 920,
        antiseptiqueBetadine: 310,
        bandesCompresses: 450,
        serumAntivenimeux: 12, // Sous le seuil de 20
        selsRehydratationSRO: 520,
        ctaAntipaludique: 410
      },
      totalStockUnites: 2622,
      joursCouvertureEstimes: 22,
      directeurRegional: {
        nom: 'M. Abdoulaye Dan Baskoré',
        titre: 'Directeur Régional de l’Éducation Nationale (DREN Maradi)',
        email: 'dren.maradi@education.gouv.ne',
        telephone: '+227 20 41 02 88',
        csiReferentRegional: 'Hôpital Régional & Centre de Santé Scolaire de Maradi'
      }
    },
    {
      codeRegion: 'RN-ZIN',
      nomRegion: 'Zinder',
      populationScolaire: 720000,
      totalEtablissements: 1240,
      tauxCouverturePEV: 86.8,
      tauxCouvertureCible: 90.0,
      couvertures: {
        bcg: 91.0,
        pentavalent: 87.4,
        polio: 88.2,
        rougeoleRubeole: 85.1,
        meningiteA: 89.6,
        hpvFilles: 73.0
      },
      stocksMedicaments: {
        paracetamol: 1100,
        antiseptiqueBetadine: 380,
        bandesCompresses: 490,
        serumAntivenimeux: 18,
        selsRehydratationSRO: 680,
        ctaAntipaludique: 490
      },
      totalStockUnites: 3158,
      joursCouvertureEstimes: 25,
      directeurRegional: {
        nom: 'M. Moustapha Kaka',
        titre: 'Directeur Régional de l’Éducation Nationale (DREN Zinder)',
        email: 'dren.zinder@education.gouv.ne',
        telephone: '+227 20 51 04 22',
        csiReferentRegional: 'Centre Hospitalier Régional de Zinder'
      }
    },
    {
      codeRegion: 'RN-TAH',
      nomRegion: 'Tahoua',
      populationScolaire: 540000,
      totalEtablissements: 980,
      tauxCouverturePEV: 89.1,
      tauxCouvertureCible: 90.0,
      couvertures: {
        bcg: 93.5,
        pentavalent: 89.8,
        polio: 91.2,
        rougeoleRubeole: 88.0,
        meningiteA: 92.4,
        hpvFilles: 78.2
      },
      stocksMedicaments: {
        paracetamol: 1450,
        antiseptiqueBetadine: 480,
        bandesCompresses: 620,
        serumAntivenimeux: 24,
        selsRehydratationSRO: 850,
        ctaAntipaludique: 560
      },
      totalStockUnites: 3984,
      joursCouvertureEstimes: 38,
      directeurRegional: {
        nom: 'M. Moussa Malam Souley',
        titre: 'Directeur Régional de l’Éducation Nationale (DREN Tahoua)',
        email: 'dren.tahoua@education.gouv.ne',
        telephone: '+227 20 61 03 54',
        csiReferentRegional: 'Centre Médical Scolaire de Tahoua'
      }
    },
    {
      codeRegion: 'RN-TIL',
      nomRegion: 'Tillabéri',
      populationScolaire: 510000,
      totalEtablissements: 1040,
      tauxCouverturePEV: 79.4, // Fort retard lié au contexte sécuritaire et crues
      tauxCouvertureCible: 90.0,
      couvertures: {
        bcg: 84.2,
        pentavalent: 80.1,
        polio: 81.3,
        rougeoleRubeole: 78.4,
        meningiteA: 82.5,
        hpvFilles: 61.2
      },
      stocksMedicaments: {
        paracetamol: 420, // RUPTURE CRITIQUE (< 500)
        antiseptiqueBetadine: 140,
        bandesCompresses: 190,
        serumAntivenimeux: 4, // RUPTURE EXTRÊME Sérum Antivenimeux en zone fleuve
        selsRehydratationSRO: 260,
        ctaAntipaludique: 180
      },
      totalStockUnites: 1194, // Alerte rouge régionale
      joursCouvertureEstimes: 9, // Moins de 10 jours!
      directeurRegional: {
        nom: 'M. Salifou Hassane',
        titre: 'Directeur Régional de l’Éducation Nationale (DREN Tillabéri)',
        email: 'dren.tillaberi@education.gouv.ne',
        telephone: '+227 20 71 18 42',
        csiReferentRegional: 'CSI Urbain & District Sanitaire de Tillabéri'
      }
    },
    {
      codeRegion: 'RN-DOS',
      nomRegion: 'Dosso',
      populationScolaire: 430000,
      totalEtablissements: 820,
      tauxCouverturePEV: 91.3,
      tauxCouvertureCible: 90.0,
      couvertures: {
        bcg: 95.8,
        pentavalent: 92.4,
        polio: 93.0,
        rougeoleRubeole: 90.6,
        meningiteA: 94.1,
        hpvFilles: 82.0
      },
      stocksMedicaments: {
        paracetamol: 1680,
        antiseptiqueBetadine: 520,
        bandesCompresses: 710,
        serumAntivenimeux: 32,
        selsRehydratationSRO: 920,
        ctaAntipaludique: 640
      },
      totalStockUnites: 4502,
      joursCouvertureEstimes: 45,
      directeurRegional: {
        nom: 'Mme Hadiza Seyni Maïga',
        titre: 'Directrice Régionale de l’Éducation Nationale (DREN Dosso)',
        email: 'dren.dosso@education.gouv.ne',
        telephone: '+227 20 65 01 12',
        csiReferentRegional: 'Centre de Santé Mère-Enfant & Scolaire de Dosso'
      }
    },
    {
      codeRegion: 'RN-DIF',
      nomRegion: 'Diffa',
      populationScolaire: 175000,
      totalEtablissements: 410,
      tauxCouverturePEV: 76.8, // RETARD CRITIQUE
      tauxCouvertureCible: 90.0,
      couvertures: {
        bcg: 82.0,
        pentavalent: 77.5,
        polio: 78.4,
        rougeoleRubeole: 75.0,
        meningiteA: 80.2,
        hpvFilles: 58.4
      },
      stocksMedicaments: {
        paracetamol: 310, // RUPTURE CRITIQUE
        antiseptiqueBetadine: 95,
        bandesCompresses: 140,
        serumAntivenimeux: 6, // RUPTURE CRITIQUE
        selsRehydratationSRO: 190,
        ctaAntipaludique: 150
      },
      totalStockUnites: 891, // Alerte rouge régionale
      joursCouvertureEstimes: 8,
      directeurRegional: {
        nom: 'M. Ibrahim Maina',
        titre: 'Directeur Régional de l’Éducation Nationale (DREN Diffa)',
        email: 'dren.diffa@education.gouv.ne',
        telephone: '+227 20 54 02 19',
        csiReferentRegional: 'Centre de Santé Intégré de Diffa Ville'
      }
    },
    {
      codeRegion: 'RN-AGA',
      nomRegion: 'Agadez',
      populationScolaire: 165000,
      totalEtablissements: 360,
      tauxCouverturePEV: 89.7,
      tauxCouvertureCible: 90.0,
      couvertures: {
        bcg: 94.0,
        pentavalent: 90.3,
        polio: 91.5,
        rougeoleRubeole: 88.6,
        meningiteA: 93.0,
        hpvFilles: 80.1
      },
      stocksMedicaments: {
        paracetamol: 1250,
        antiseptiqueBetadine: 410,
        bandesCompresses: 550,
        serumAntivenimeux: 28,
        selsRehydratationSRO: 720,
        ctaAntipaludique: 480
      },
      totalStockUnites: 3438,
      joursCouvertureEstimes: 42,
      directeurRegional: {
        nom: 'M. Mano Aghali',
        titre: 'Directeur Régional de l’Éducation Nationale (DREN Agadez)',
        email: 'dren.agadez@education.gouv.ne',
        telephone: '+227 20 44 01 77',
        csiReferentRegional: 'Centre Hospitalier Régional d’Agadez'
      }
    }
  ],

  // 3ème Trimestre 2025-2026 (Fin d'année scolaire précédente)
  'T3_2025_2026': [
    {
      codeRegion: 'RN-NIA',
      nomRegion: 'Niamey',
      populationScolaire: 405000,
      totalEtablissements: 635,
      tauxCouverturePEV: 93.5,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 97.5, pentavalent: 94.8, polio: 95.2, rougeoleRubeole: 93.0, meningiteA: 96.5, hpvFilles: 82.0 },
      stocksMedicaments: { paracetamol: 2100, antiseptiqueBetadine: 750, bandesCompresses: 1050, serumAntivenimeux: 40, selsRehydratationSRO: 1200, ctaAntipaludique: 850 },
      totalStockUnites: 5990,
      joursCouvertureEstimes: 55,
      directeurRegional: { nom: 'Dr. Fatouma Maïga', titre: 'DREN Niamey', email: 'dren.niamey@education.gouv.ne', telephone: '+227 20 73 24 15', csiReferentRegional: 'CSI Central' }
    },
    {
      codeRegion: 'RN-MAR',
      nomRegion: 'Maradi',
      populationScolaire: 670000,
      totalEtablissements: 1105,
      tauxCouverturePEV: 86.9,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 91.0, pentavalent: 87.5, polio: 88.5, rougeoleRubeole: 85.8, meningiteA: 89.5, hpvFilles: 72.5 },
      stocksMedicaments: { paracetamol: 1350, antiseptiqueBetadine: 420, bandesCompresses: 580, serumAntivenimeux: 19, selsRehydratationSRO: 710, ctaAntipaludique: 520 },
      totalStockUnites: 3599,
      joursCouvertureEstimes: 32,
      directeurRegional: { nom: 'M. Abdoulaye Dan Baskoré', titre: 'DREN Maradi', email: 'dren.maradi@education.gouv.ne', telephone: '+227 20 41 02 88', csiReferentRegional: 'CHR Maradi' }
    },
    {
      codeRegion: 'RN-ZIN',
      nomRegion: 'Zinder',
      populationScolaire: 705000,
      totalEtablissements: 1220,
      tauxCouverturePEV: 85.2,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 89.8, pentavalent: 85.9, polio: 86.8, rougeoleRubeole: 83.5, meningiteA: 88.0, hpvFilles: 70.5 },
      stocksMedicaments: { paracetamol: 1420, antiseptiqueBetadine: 450, bandesCompresses: 610, serumAntivenimeux: 22, selsRehydratationSRO: 790, ctaAntipaludique: 580 },
      totalStockUnites: 3872,
      joursCouvertureEstimes: 34,
      directeurRegional: { nom: 'M. Moustapha Kaka', titre: 'DREN Zinder', email: 'dren.zinder@education.gouv.ne', telephone: '+227 20 51 04 22', csiReferentRegional: 'CHR Zinder' }
    },
    {
      codeRegion: 'RN-TAH',
      nomRegion: 'Tahoua',
      populationScolaire: 530000,
      totalEtablissements: 965,
      tauxCouverturePEV: 87.8,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 92.1, pentavalent: 88.5, polio: 89.9, rougeoleRubeole: 86.5, meningiteA: 91.0, hpvFilles: 76.0 },
      stocksMedicaments: { paracetamol: 1520, antiseptiqueBetadine: 510, bandesCompresses: 660, serumAntivenimeux: 26, selsRehydratationSRO: 890, ctaAntipaludique: 610 },
      totalStockUnites: 4216,
      joursCouvertureEstimes: 40,
      directeurRegional: { nom: 'M. Moussa Malam Souley', titre: 'DREN Tahoua', email: 'dren.tahoua@education.gouv.ne', telephone: '+227 20 61 03 54', csiReferentRegional: 'CMS Tahoua' }
    },
    {
      codeRegion: 'RN-TIL',
      nomRegion: 'Tillabéri',
      populationScolaire: 500000,
      totalEtablissements: 1025,
      tauxCouverturePEV: 78.1,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 83.0, pentavalent: 78.9, polio: 80.0, rougeoleRubeole: 77.0, meningiteA: 81.2, hpvFilles: 59.0 },
      stocksMedicaments: { paracetamol: 680, antiseptiqueBetadine: 210, bandesCompresses: 290, serumAntivenimeux: 8, selsRehydratationSRO: 390, ctaAntipaludique: 270 },
      totalStockUnites: 1848,
      joursCouvertureEstimes: 14,
      directeurRegional: { nom: 'M. Salifou Hassane', titre: 'DREN Tillabéri', email: 'dren.tillaberi@education.gouv.ne', telephone: '+227 20 71 18 42', csiReferentRegional: 'District Sanitaire Tillabéri' }
    },
    {
      codeRegion: 'RN-DOS',
      nomRegion: 'Dosso',
      populationScolaire: 420000,
      totalEtablissements: 810,
      tauxCouverturePEV: 90.5,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 95.0, pentavalent: 91.5, polio: 92.1, rougeoleRubeole: 89.8, meningiteA: 93.2, hpvFilles: 80.5 },
      stocksMedicaments: { paracetamol: 1750, antiseptiqueBetadine: 550, bandesCompresses: 740, serumAntivenimeux: 34, selsRehydratationSRO: 960, ctaAntipaludique: 680 },
      totalStockUnites: 4714,
      joursCouvertureEstimes: 48,
      directeurRegional: { nom: 'Mme Hadiza Seyni', titre: 'DREN Dosso', email: 'dren.dosso@education.gouv.ne', telephone: '+227 20 65 01 12', csiReferentRegional: 'CSME Dosso' }
    },
    {
      codeRegion: 'RN-DIF',
      nomRegion: 'Diffa',
      populationScolaire: 170000,
      totalEtablissements: 405,
      tauxCouverturePEV: 75.2,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 80.5, pentavalent: 76.0, polio: 77.0, rougeoleRubeole: 73.5, meningiteA: 78.9, hpvFilles: 56.0 },
      stocksMedicaments: { paracetamol: 490, antiseptiqueBetadine: 130, bandesCompresses: 190, serumAntivenimeux: 7, selsRehydratationSRO: 260, ctaAntipaludique: 210 },
      totalStockUnites: 1287,
      joursCouvertureEstimes: 12,
      directeurRegional: { nom: 'M. Ibrahim Maina', titre: 'DREN Diffa', email: 'dren.diffa@education.gouv.ne', telephone: '+227 20 54 02 19', csiReferentRegional: 'CSI Diffa Ville' }
    },
    {
      codeRegion: 'RN-AGA',
      nomRegion: 'Agadez',
      populationScolaire: 160000,
      totalEtablissements: 355,
      tauxCouverturePEV: 88.9,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 93.2, pentavalent: 89.5, polio: 90.8, rougeoleRubeole: 87.8, meningiteA: 92.1, hpvFilles: 78.5 },
      stocksMedicaments: { paracetamol: 1320, antiseptiqueBetadine: 430, bandesCompresses: 580, serumAntivenimeux: 30, selsRehydratationSRO: 760, ctaAntipaludique: 510 },
      totalStockUnites: 3630,
      joursCouvertureEstimes: 44,
      directeurRegional: { nom: 'M. Mano Aghali', titre: 'DREN Agadez', email: 'dren.agadez@education.gouv.ne', telephone: '+227 20 44 01 77', csiReferentRegional: 'CHR Agadez' }
    }
  ],

  // 2ème Trimestre 2025-2026
  'T2_2025_2026': [
    {
      codeRegion: 'RN-NIA',
      nomRegion: 'Niamey',
      populationScolaire: 405000,
      totalEtablissements: 635,
      tauxCouverturePEV: 92.8,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 97.0, pentavalent: 94.0, polio: 94.5, rougeoleRubeole: 92.1, meningiteA: 95.8, hpvFilles: 80.5 },
      stocksMedicaments: { paracetamol: 2300, antiseptiqueBetadine: 820, bandesCompresses: 1150, serumAntivenimeux: 42, selsRehydratationSRO: 1320, ctaAntipaludique: 910 },
      totalStockUnites: 6542,
      joursCouvertureEstimes: 60,
      directeurRegional: { nom: 'Dr. Fatouma Maïga', titre: 'DREN Niamey', email: 'dren.niamey@education.gouv.ne', telephone: '+227 20 73 24 15', csiReferentRegional: 'CSI Central' }
    },
    {
      codeRegion: 'RN-MAR',
      nomRegion: 'Maradi',
      populationScolaire: 670000,
      totalEtablissements: 1105,
      tauxCouverturePEV: 85.4,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 89.5, pentavalent: 86.0, polio: 87.2, rougeoleRubeole: 84.1, meningiteA: 88.0, hpvFilles: 70.0 },
      stocksMedicaments: { paracetamol: 1500, antiseptiqueBetadine: 480, bandesCompresses: 650, serumAntivenimeux: 24, selsRehydratationSRO: 820, ctaAntipaludique: 590 },
      totalStockUnites: 4064,
      joursCouvertureEstimes: 36,
      directeurRegional: { nom: 'M. Abdoulaye Dan Baskoré', titre: 'DREN Maradi', email: 'dren.maradi@education.gouv.ne', telephone: '+227 20 41 02 88', csiReferentRegional: 'CHR Maradi' }
    },
    {
      codeRegion: 'RN-ZIN',
      nomRegion: 'Zinder',
      populationScolaire: 705000,
      totalEtablissements: 1220,
      tauxCouverturePEV: 84.0,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 88.5, pentavalent: 84.5, polio: 85.5, rougeoleRubeole: 82.0, meningiteA: 86.8, hpvFilles: 68.5 },
      stocksMedicaments: { paracetamol: 1650, antiseptiqueBetadine: 520, bandesCompresses: 710, serumAntivenimeux: 28, selsRehydratationSRO: 920, ctaAntipaludique: 670 },
      totalStockUnites: 4498,
      joursCouvertureEstimes: 39,
      directeurRegional: { nom: 'M. Moustapha Kaka', titre: 'DREN Zinder', email: 'dren.zinder@education.gouv.ne', telephone: '+227 20 51 04 22', csiReferentRegional: 'CHR Zinder' }
    },
    {
      codeRegion: 'RN-TAH',
      nomRegion: 'Tahoua',
      populationScolaire: 530000,
      totalEtablissements: 965,
      tauxCouverturePEV: 86.5,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 90.8, pentavalent: 87.0, polio: 88.5, rougeoleRubeole: 85.0, meningiteA: 89.5, hpvFilles: 74.0 },
      stocksMedicaments: { paracetamol: 1600, antiseptiqueBetadine: 540, bandesCompresses: 700, serumAntivenimeux: 28, selsRehydratationSRO: 940, ctaAntipaludique: 650 },
      totalStockUnites: 4458,
      joursCouvertureEstimes: 42,
      directeurRegional: { nom: 'M. Moussa Malam Souley', titre: 'DREN Tahoua', email: 'dren.tahoua@education.gouv.ne', telephone: '+227 20 61 03 54', csiReferentRegional: 'CMS Tahoua' }
    },
    {
      codeRegion: 'RN-TIL',
      nomRegion: 'Tillabéri',
      populationScolaire: 500000,
      totalEtablissements: 1025,
      tauxCouverturePEV: 76.5,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 81.5, pentavalent: 77.0, polio: 78.5, rougeoleRubeole: 75.5, meningiteA: 79.5, hpvFilles: 57.0 },
      stocksMedicaments: { paracetamol: 820, antiseptiqueBetadine: 260, bandesCompresses: 340, serumAntivenimeux: 12, selsRehydratationSRO: 460, ctaAntipaludique: 320 },
      totalStockUnites: 2212,
      joursCouvertureEstimes: 17,
      directeurRegional: { nom: 'M. Salifou Hassane', titre: 'DREN Tillabéri', email: 'dren.tillaberi@education.gouv.ne', telephone: '+227 20 71 18 42', csiReferentRegional: 'District Sanitaire Tillabéri' }
    },
    {
      codeRegion: 'RN-DOS',
      nomRegion: 'Dosso',
      populationScolaire: 420000,
      totalEtablissements: 810,
      tauxCouverturePEV: 89.8,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 94.2, pentavalent: 90.8, polio: 91.5, rougeoleRubeole: 89.0, meningiteA: 92.5, hpvFilles: 79.0 },
      stocksMedicaments: { paracetamol: 1820, antiseptiqueBetadine: 580, bandesCompresses: 770, serumAntivenimeux: 36, selsRehydratationSRO: 1010, ctaAntipaludique: 710 },
      totalStockUnites: 4926,
      joursCouvertureEstimes: 50,
      directeurRegional: { nom: 'Mme Hadiza Seyni', titre: 'DREN Dosso', email: 'dren.dosso@education.gouv.ne', telephone: '+227 20 65 01 12', csiReferentRegional: 'CSME Dosso' }
    },
    {
      codeRegion: 'RN-DIF',
      nomRegion: 'Diffa',
      populationScolaire: 170000,
      totalEtablissements: 405,
      tauxCouverturePEV: 73.8,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 79.0, pentavalent: 74.5, polio: 75.8, rougeoleRubeole: 72.0, meningiteA: 77.5, hpvFilles: 54.0 },
      stocksMedicaments: { paracetamol: 590, antiseptiqueBetadine: 160, bandesCompresses: 230, serumAntivenimeux: 9, selsRehydratationSRO: 310, ctaAntipaludique: 250 },
      totalStockUnites: 1549,
      joursCouvertureEstimes: 14,
      directeurRegional: { nom: 'M. Ibrahim Maina', titre: 'DREN Diffa', email: 'dren.diffa@education.gouv.ne', telephone: '+227 20 54 02 19', csiReferentRegional: 'CSI Diffa Ville' }
    },
    {
      codeRegion: 'RN-AGA',
      nomRegion: 'Agadez',
      populationScolaire: 160000,
      totalEtablissements: 355,
      tauxCouverturePEV: 88.0,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 92.5, pentavalent: 88.8, polio: 90.0, rougeoleRubeole: 87.0, meningiteA: 91.2, hpvFilles: 77.0 },
      stocksMedicaments: { paracetamol: 1410, antiseptiqueBetadine: 460, bandesCompresses: 620, serumAntivenimeux: 32, selsRehydratationSRO: 810, ctaAntipaludique: 540 },
      totalStockUnites: 3872,
      joursCouvertureEstimes: 46,
      directeurRegional: { nom: 'M. Mano Aghali', titre: 'DREN Agadez', email: 'dren.agadez@education.gouv.ne', telephone: '+227 20 44 01 77', csiReferentRegional: 'CHR Agadez' }
    }
  ],

  // 1er Trimestre 2025-2026 (Il y a 1 an)
  'T1_2025_2026': [
    {
      codeRegion: 'RN-NIA',
      nomRegion: 'Niamey',
      populationScolaire: 400000,
      totalEtablissements: 630,
      tauxCouverturePEV: 91.9,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 96.2, pentavalent: 93.1, polio: 93.8, rougeoleRubeole: 91.0, meningiteA: 94.9, hpvFilles: 78.5 },
      stocksMedicaments: { paracetamol: 2150, antiseptiqueBetadine: 780, bandesCompresses: 1080, serumAntivenimeux: 38, selsRehydratationSRO: 1250, ctaAntipaludique: 870 },
      totalStockUnites: 6168,
      joursCouvertureEstimes: 57,
      directeurRegional: { nom: 'Dr. Fatouma Maïga', titre: 'DREN Niamey', email: 'dren.niamey@education.gouv.ne', telephone: '+227 20 73 24 15', csiReferentRegional: 'CSI Central' }
    },
    {
      codeRegion: 'RN-MAR',
      nomRegion: 'Maradi',
      populationScolaire: 660000,
      totalEtablissements: 1090,
      tauxCouverturePEV: 84.1,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 88.0, pentavalent: 84.5, polio: 85.8, rougeoleRubeole: 82.5, meningiteA: 86.5, hpvFilles: 68.0 },
      stocksMedicaments: { paracetamol: 1650, antiseptiqueBetadine: 520, bandesCompresses: 710, serumAntivenimeux: 28, selsRehydratationSRO: 900, ctaAntipaludique: 640 },
      totalStockUnites: 4448,
      joursCouvertureEstimes: 40,
      directeurRegional: { nom: 'M. Abdoulaye Dan Baskoré', titre: 'DREN Maradi', email: 'dren.maradi@education.gouv.ne', telephone: '+227 20 41 02 88', csiReferentRegional: 'CHR Maradi' }
    },
    {
      codeRegion: 'RN-ZIN',
      nomRegion: 'Zinder',
      populationScolaire: 690000,
      totalEtablissements: 1205,
      tauxCouverturePEV: 82.7,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 87.2, pentavalent: 83.0, polio: 84.2, rougeoleRubeole: 80.8, meningiteA: 85.5, hpvFilles: 66.0 },
      stocksMedicaments: { paracetamol: 1780, antiseptiqueBetadine: 560, bandesCompresses: 760, serumAntivenimeux: 30, selsRehydratationSRO: 990, ctaAntipaludique: 720 },
      totalStockUnites: 4840,
      joursCouvertureEstimes: 43,
      directeurRegional: { nom: 'M. Moustapha Kaka', titre: 'DREN Zinder', email: 'dren.zinder@education.gouv.ne', telephone: '+227 20 51 04 22', csiReferentRegional: 'CHR Zinder' }
    },
    {
      codeRegion: 'RN-TAH',
      nomRegion: 'Tahoua',
      populationScolaire: 520000,
      totalEtablissements: 950,
      tauxCouverturePEV: 85.2,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 89.5, pentavalent: 85.8, polio: 87.2, rougeoleRubeole: 83.5, meningiteA: 88.0, hpvFilles: 72.0 },
      stocksMedicaments: { paracetamol: 1720, antiseptiqueBetadine: 580, bandesCompresses: 750, serumAntivenimeux: 32, selsRehydratationSRO: 1010, ctaAntipaludique: 700 },
      totalStockUnites: 4792,
      joursCouvertureEstimes: 45,
      directeurRegional: { nom: 'M. Moussa Malam Souley', titre: 'DREN Tahoua', email: 'dren.tahoua@education.gouv.ne', telephone: '+227 20 61 03 54', csiReferentRegional: 'CMS Tahoua' }
    },
    {
      codeRegion: 'RN-TIL',
      nomRegion: 'Tillabéri',
      populationScolaire: 490000,
      totalEtablissements: 1010,
      tauxCouverturePEV: 74.8,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 80.0, pentavalent: 75.5, polio: 76.8, rougeoleRubeole: 73.8, meningiteA: 78.0, hpvFilles: 55.0 },
      stocksMedicaments: { paracetamol: 950, antiseptiqueBetadine: 310, bandesCompresses: 410, serumAntivenimeux: 15, selsRehydratationSRO: 540, ctaAntipaludique: 380 },
      totalStockUnites: 2605,
      joursCouvertureEstimes: 20,
      directeurRegional: { nom: 'M. Salifou Hassane', titre: 'DREN Tillabéri', email: 'dren.tillaberi@education.gouv.ne', telephone: '+227 20 71 18 42', csiReferentRegional: 'District Sanitaire Tillabéri' }
    },
    {
      codeRegion: 'RN-DOS',
      nomRegion: 'Dosso',
      populationScolaire: 410000,
      totalEtablissements: 800,
      tauxCouverturePEV: 88.7,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 93.1, pentavalent: 89.8, polio: 90.5, rougeoleRubeole: 88.0, meningiteA: 91.5, hpvFilles: 77.0 },
      stocksMedicaments: { paracetamol: 1910, antiseptiqueBetadine: 610, bandesCompresses: 810, serumAntivenimeux: 38, selsRehydratationSRO: 1060, ctaAntipaludique: 750 },
      totalStockUnites: 5178,
      joursCouvertureEstimes: 52,
      directeurRegional: { nom: 'Mme Hadiza Seyni', titre: 'DREN Dosso', email: 'dren.dosso@education.gouv.ne', telephone: '+227 20 65 01 12', csiReferentRegional: 'CSME Dosso' }
    },
    {
      codeRegion: 'RN-DIF',
      nomRegion: 'Diffa',
      populationScolaire: 165000,
      totalEtablissements: 395,
      tauxCouverturePEV: 72.1,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 77.5, pentavalent: 73.0, polio: 74.2, rougeoleRubeole: 70.5, meningiteA: 76.0, hpvFilles: 52.0 },
      stocksMedicaments: { paracetamol: 710, antiseptiqueBetadine: 190, bandesCompresses: 270, serumAntivenimeux: 11, selsRehydratationSRO: 370, ctaAntipaludique: 290 },
      totalStockUnites: 1841,
      joursCouvertureEstimes: 17,
      directeurRegional: { nom: 'M. Ibrahim Maina', titre: 'DREN Diffa', email: 'dren.diffa@education.gouv.ne', telephone: '+227 20 54 02 19', csiReferentRegional: 'CSI Diffa Ville' }
    },
    {
      codeRegion: 'RN-AGA',
      nomRegion: 'Agadez',
      populationScolaire: 155000,
      totalEtablissements: 350,
      tauxCouverturePEV: 86.8,
      tauxCouvertureCible: 90.0,
      couvertures: { bcg: 91.2, pentavalent: 87.5, polio: 89.0, rougeoleRubeole: 85.8, meningiteA: 90.0, hpvFilles: 75.0 },
      stocksMedicaments: { paracetamol: 1500, antiseptiqueBetadine: 490, bandesCompresses: 660, serumAntivenimeux: 35, selsRehydratationSRO: 860, ctaAntipaludique: 580 },
      totalStockUnites: 4125,
      joursCouvertureEstimes: 48,
      directeurRegional: { nom: 'M. Mano Aghali', titre: 'DREN Agadez', email: 'dren.agadez@education.gouv.ne', telephone: '+227 20 44 01 77', csiReferentRegional: 'CHR Agadez' }
    }
  ]
};

// Journal chronologique initial des alertes sanitaires
export const INITIAL_ALERTES_SANTE: AlerteStockSante[] = [
  {
    id: 'ALT-SANTE-2026-001',
    timestamp: '2026-10-02 08:34:12',
    codeRegion: 'RN-TIL',
    nomRegion: 'Tillabéri',
    typeMedicament: 'Sérum Antivenimeux d\'Urgence (Bithérapie)',
    stockActuel: 4,
    seuilCritique: 20,
    joursRestants: 3,
    declencheur: 'AUTOMATIQUE_SURVEILLANCE',
    statut: 'CRITIQUE_NON_TRAITEE',
    observations: 'Stock résiduel critique de 4 flacons pour 1040 établissements en zone fluviale post-hivernage.',
    actionEntreprise: 'En attente d’ordre de virement logistique DRFM'
  },
  {
    id: 'ALT-SANTE-2026-002',
    timestamp: '2026-10-01 14:15:00',
    codeRegion: 'RN-DIF',
    nomRegion: 'Diffa',
    typeMedicament: 'Paracétamol Pédiatrique & SRO',
    stockActuel: 310,
    seuilCritique: 500,
    joursRestants: 8,
    declencheur: 'MEDECIN_CSI',
    statut: 'NOTIFICATION_DREN_ENVOYEE',
    observations: 'Rupture imminente suite à un afflux d’élèves déplacés dans les communes de Bosso et Chétimari.',
    actionEntreprise: 'Notification officielle transmise à la DREN Diffa et ONPPC',
    dateNotificationEmail: '2026-10-01 15:00:22'
  },
  {
    id: 'ALT-SANTE-2026-003',
    timestamp: '2026-09-28 11:20:45',
    codeRegion: 'RN-MAR',
    nomRegion: 'Maradi',
    typeMedicament: 'Sérum Antivenimeux Polyvalent',
    stockActuel: 12,
    seuilCritique: 20,
    joursRestants: 9,
    declencheur: 'SIGNALEMENT_INSPECTION',
    statut: 'ORDRE_ACHEMINEMENT_DRFM',
    observations: 'Demande urgente de 50 flacons validée par la DREN Maradi pour les départements de Guidan-Roumdji et Madarounfa.',
    actionEntreprise: 'Bordereau d’expédition n° BEX-DRFM-2026-049 en cours d’acheminement par camion frigorifique'
  },
  {
    id: 'ALT-SANTE-2026-004',
    timestamp: '2026-09-24 09:12:00',
    codeRegion: 'RN-ZIN',
    nomRegion: 'Zinder',
    typeMedicament: 'CTA Antipaludique Pédiatrique',
    stockActuel: 490,
    seuilCritique: 500,
    joursRestants: 14,
    declencheur: 'AUTOMATIQUE_SURVEILLANCE',
    statut: 'RESOLUE_REASSORTIE',
    observations: 'Réassort de 800 boîtes réceptionné au magasin régional de Zinder.',
    actionEntreprise: 'Stock porté à 1290 unités le 26/09/2026'
  }
];

// Annotations initiales sur les graphiques
export const INITIAL_ANNOTATIONS_SANTE: AnnotationGraphiqueSante[] = [
  {
    id: 'ANN-SANTE-01',
    date: '2026-10-02',
    heure: '09:15',
    codeRegion: 'RN-TIL',
    nomRegion: 'Tillabéri',
    indicateurCible: 'SERUM_ANTIVENIMEUX',
    auteurNom: 'Dr. Boubacar Oumarou',
    auteurRole: 'Médecin Référent Santé Scolaire Tillabéri',
    texte: 'Urgence absolue : crue du fleuve ayant isolé 14 écoles du secteur d’Ayorou. Besoin immédiat de 30 doses de sérum et 500 flacons d’antiseptique.',
    niveauPriorite: 'URGENCE_SANITAIRE',
    traitee: false
  },
  {
    id: 'ANN-SANTE-02',
    date: '2026-09-30',
    heure: '16:40',
    codeRegion: 'RN-DIF',
    nomRegion: 'Diffa',
    indicateurCible: 'COUVERTURE_PEV',
    auteurNom: 'M. Ibrahim Maina',
    auteurRole: 'DREN Diffa',
    texte: 'Campagne de rattrapage vaccinal Méningite et Rougeole planifiée du 15 au 22 octobre 2026 avec l’appui de l’OMS et de l’UNICEF.',
    niveauPriorite: 'INFO',
    traitee: true
  },
  {
    id: 'ANN-SANTE-03',
    date: '2026-09-27',
    heure: '10:05',
    codeRegion: 'RN-MAR',
    nomRegion: 'Maradi',
    indicateurCible: 'STOCKS_MEDICAMENTS',
    auteurNom: 'Dr. Amina Issa',
    auteurRole: 'Inspectrice Médicoscolaire DREN Maradi',
    texte: 'Le seuil critique sur le sérum antivenimeux a été atteint suite à 3 morsures signalées dans les écoles de brousse de Tessaoua.',
    niveauPriorite: 'ATTENTION',
    traitee: true
  }
];
