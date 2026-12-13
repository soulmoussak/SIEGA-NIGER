/**
 * SIGEA-MEN Niger — Service Suivi-Évaluation, Apprentissage & Leçons Apprises (MEAL)
 * Sépare strictement les données, indicateurs, constats et leçons apprises :
 *   1. Volet Ministères, Directions & EPA (Action publique gouvernementale)
 *   2. Volet Partenaires Techniques & Financiers (PTF / Bailleurs FCSE & Coopération)
 */

import { SIGEAUser } from '../types/sigea';
import { AuditLogger } from './auditLogger';
import { CamosCentralDbService } from './camosCentralDbService';

export type MealActorVolet = 'MINISTERES_ETAT' | 'PARTENAIRES_PTF';

export type MealDomain =
  | 'EXECUTION_FINANCIERE_LOLF'
  | 'PEDAGOGIE_EXAMENS_QUALITE'
  | 'RH_BIOMETRIE_CAPACITES'
  | 'INFRA_ANFICT_CANTINES'
  | 'GOUVERNANCE_CONDITIONNALITES';

export type MealAdoptionStatus = 'CAPITALISEE' | 'EN_DEPLOIEMENT' | 'ARBITRAGE_REQUIS';

export interface CamosMealLessonRecord {
  id: string;
  reference: string;
  volet: MealActorVolet;
  acteurNom: string;
  acteurSigle: string;
  domaine: MealDomain;
  periode: string;
  titreEvaluation: string;
  constatEvaluation: string;
  apprentissageCle: string;
  leconApprise: string;
  recommandationAction: string;
  sourceEvidenceSigea: string;
  impactMesure: string;
  niveauPriorite: 'HAUTE' | 'MOYENNE' | 'STRATEGIQUE';
  statutAdoption: MealAdoptionStatus;
  responsableSuivi: string;
  dateCapitalisation: string;
  auteurNom: string;
}

const KEY_MEAL = 'SIGEA_CAMOS_MEAL_LESSONS_V1';

const INITIAL_MEAL_LESSONS: CamosMealLessonRecord[] = [
  // ===================== VOLET MINISTÈRES & ÉTAT =====================
  {
    id: 'MEAL-MIN-01',
    reference: 'MEAL/ETAT/2026-01',
    volet: 'MINISTERES_ETAT',
    acteurNom: 'Ministère de l’Éducation Nationale — DAF & DREN',
    acteurSigle: 'MEN / DAF · LOLF',
    domaine: 'EXECUTION_FINANCIERE_LOLF',
    periode: 'T3 2026',
    titreEvaluation: 'Délégation des crédits Prog. 021 & 022 vers les 8 DREN et COGES',
    constatEvaluation:
      'Les lignes Titre 3 déléguées avant février atteignent un taux de justification supérieur de 21 pts à celles débloquées au T2.',
    apprentissageCle:
      'L’anticipation du calendrier d’ouverture des crédits délégués dès janvier supprime le goulot de fin d’exercice comptable.',
    leconApprise:
      'Instaurer un seuil automatique d’alerte DAF dès que l’exécution d’un crédit délégué reste sous 55 % à mi-parcours.',
    recommandationAction:
      'Généraliser la signature électronique des bordereaux de reddition de comptes DREN/DDEN avant le 15 de chaque trimestre.',
    sourceEvidenceSigea: 'DAFDataService · Lignes LOLF & Crédits délégués',
    impactMesure: '+14,2 pts d’absorption déconcentrée dans les 8 DREN',
    niveauPriorite: 'STRATEGIQUE',
    statutAdoption: 'EN_DEPLOIEMENT',
    responsableSuivi: 'DAF MEN & URSE Régionales',
    dateCapitalisation: '2026-11-18',
    auteurNom: 'Cellule S&E CAMOS Primature'
  },
  {
    id: 'MEAL-MIN-02',
    reference: 'MEAL/ETAT/2026-02',
    volet: 'MINISTERES_ETAT',
    acteurNom: 'DRH MEN & Inspection Générale des Services',
    acteurSigle: 'MEN / DRH · CPB',
    domaine: 'RH_BIOMETRIE_CAPACITES',
    periode: 'T3 2026',
    titreEvaluation: 'Assainissement des effectifs par Carte Professionnelle Biométrique',
    constatEvaluation:
      'Le croisement empreintes/NID entre DRH et MFPTE a révélé des doublons public-privé et des postes non pourvus en zone rurale.',
    apprentissageCle:
      'Le contrôle biométrique ponctuel doit être couplé au pointage trimestriel en établissement pour éviter le redéploiement fictif.',
    leconApprise:
      'Conditionner le maintien sur l’état de solde au rattachement à une école active validée par le Directeur et l’ICEP.',
    recommandationAction:
      'Apurer systématiquement les litiges biométriques sous 21 jours et réallouer les économies budgétaires vers les zones déficitaires (Tillabéri/Tahoua).',
    sourceEvidenceSigea: 'CarteBiometriqueService · Litiges & Économies',
    impactMesure: 'Récupération directe de masse salariale pour financer les contractuels ruraux',
    niveauPriorite: 'HAUTE',
    statutAdoption: 'CAPITALISEE',
    responsableSuivi: 'DRH MEN & IGS',
    dateCapitalisation: '2026-11-24',
    auteurNom: 'Direction des Ressources Humaines'
  },
  {
    id: 'MEAL-MIN-03',
    reference: 'MEAL/ETAT/2026-03',
    volet: 'MINISTERES_ETAT',
    acteurNom: 'Direction des Examens et Concours (DEC/OS) & DGE',
    acteurSigle: 'MEN / DEC/OS',
    domaine: 'PEDAGOGIE_EXAMENS_QUALITE',
    periode: 'Session 2026',
    titreEvaluation: 'Écart d’admissibilité entre primaire (CEP 62,7 %) et collège (BEPC 48,9 %)',
    constatEvaluation:
      'La déperdition entre CM2 et 3ème reste fortement corrélée au ratio élèves/maître élevé et aux manuels scientifiques manquants.',
    apprentissageCle:
      'Les cantines scolaires et les manuels livrés avant novembre améliorent sensiblement le maintien et l’achèvement des filles au cycle Base 2.',
    leconApprise:
      'Prioriser l’envoi groupé manuels + tables-bancs + cantine vers les CEG de proximité des communes à faible admissibilité BEPC.',
    recommandationAction:
      'Relier les résultats par centre d’examen DEC/OS aux dotations ciblées de l’année N+1 dans la carte scolaire DEP.',
    sourceEvidenceSigea: 'ExamensDataService & LogistiqueDataService',
    impactMesure: 'Ciblage précis des 480 centres BEPC à renforcer avant la rentrée suivante',
    niveauPriorite: 'STRATEGIQUE',
    statutAdoption: 'ARBITRAGE_REQUIS',
    responsableSuivi: 'DEC/OS, DGE & DEP',
    dateCapitalisation: '2026-12-01',
    auteurNom: 'Comité Pédagogique National'
  },
  {
    id: 'MEAL-MIN-04',
    reference: 'MEAL/ETAT/2026-04',
    volet: 'MINISTERES_ETAT',
    acteurNom: 'DIES MEN, Collectivités ANFICT & Fédérations CGDES',
    acteurSigle: 'DIES / ANFICT',
    domaine: 'INFRA_ANFICT_CANTINES',
    periode: 'T4 2026',
    titreEvaluation: 'Construction modulaire 63 m² PMR & approvisionnement cantines en circuits courts',
    constatEvaluation:
      'Les chantiers en briques BTC supervisés conjointement par commune + DREN + CGDES livrent plus vite que les lots centralisés.',
    apprentissageCle:
      'L’implication du CGDES dans la réception technique et l’achat local de mil/niébé réduit les retards d’approvisionnement.',
    leconApprise:
      'Associer systématiquement un comité villageois CGDES formé au contrôle des normes 63 m²/WASH et des stocks alimentaires.',
    recommandationAction:
      'Basculer 30 % des cantines en zone vulnérable vers le circuit court communal sécurisé avec stock tampon de 30 jours.',
    sourceEvidenceSigea: 'CantinesDataService & Suivi Chantiers ANFICT',
    impactMesure: 'Réduction moyenne de 19 jours sur les ruptures alimentaires rurales',
    niveauPriorite: 'HAUTE',
    statutAdoption: 'EN_DEPLOIEMENT',
    responsableSuivi: 'DIES MEN & ANFICT',
    dateCapitalisation: '2026-12-03',
    auteurNom: 'Cellule Infrastructure & Cantines'
  },

  // ===================== VOLET PARTENAIRES TECHNIQUES & FINANCIERS (PTF) =====================
  {
    id: 'MEAL-PTF-01',
    reference: 'MEAL/PTF/2026-01',
    volet: 'PARTENAIRES_PTF',
    acteurNom: 'Pool Bailleurs FCSE (GPE/PME, UNICEF, UE, AFD)',
    acteurSigle: 'Pool PTF · FCSE',
    domaine: 'GOUVERNANCE_CONDITIONNALITES',
    periode: 'T3 2026',
    titreEvaluation: 'Impact du seuil conditionnel d’absorption de 75 % sur le déblocage des tranches',
    constatEvaluation:
      'Le suivi mensuel conjoint des ILD et la revue anticipée à T2 ont permis de franchir le seuil des 75 % sans geler les tranches.',
    apprentissageCle:
      'Des revues trimestrielles conjointes sur données SIGEA fiabilisées (IFD > 95 %) raccourcissent de moitié les discussions de tranche.',
    leconApprise:
      'Remplacer la vérification documentaire tardive de fin d’année par un tableau de bord trimestriel partagé des preuves ILD.',
    recommandationAction:
      'Standardiser un format unique d’état justificatif RSF accepté par l’ensemble des 8 partenaires du fonds commun FCSE.',
    sourceEvidenceSigea: 'Suivi FCSE & Audits Fiduciaires CAMOS',
    impactMesure: 'Gain estimé de 28 jours sur le cycle de déblocage des tranches PTF',
    niveauPriorite: 'STRATEGIQUE',
    statutAdoption: 'CAPITALISEE',
    responsableSuivi: 'Chef de file PTF (UNICEF) & CAMOS',
    dateCapitalisation: '2026-11-20',
    auteurNom: 'Secrétariat Conjoint FCSE / PTF'
  },
  {
    id: 'MEAL-PTF-02',
    reference: 'MEAL/PTF/2026-02',
    volet: 'PARTENAIRES_PTF',
    acteurNom: 'Partenaires Infrastructure & Marchés (AFD, LuxDev, Suisse DDC)',
    acteurSigle: 'AFD / LuxDev / DDC',
    domaine: 'INFRA_ANFICT_CANTINES',
    periode: 'T3 2026',
    titreEvaluation: 'Délais d’Avis de Non-Objection (ANO) sur marchés SIGMAP & BTC',
    constatEvaluation:
      'Les dossiers soumis sans dossier technique complet PMR/WASH entraînent 2 à 3 allers-retours d’ANO avec les bailleurs.',
    apprentissageCle:
      'Une check-list préalable vérifiée par CAMOS et la DGCMP avant envoi au PTF élimine 80 % des demandes de compléments.',
    leconApprise:
      'Exiger la validation de la check-list environnementale, PMR et foncière avant transmission pour ANO partenaire.',
    recommandationAction:
      'Maintenir un délai plafond de 10 jours ouvrés pour l’ANO partenaire lorsque la check-list SIGMAP CAMOS est complète.',
    sourceEvidenceSigea: 'Chaîne Visas SIGMAP / ANO PTF CAMOS',
    impactMesure: 'Réduction des rejets techniques d’ANO sur les marchés régionaux',
    niveauPriorite: 'HAUTE',
    statutAdoption: 'EN_DEPLOIEMENT',
    responsableSuivi: 'Points Focaux Passation PTF',
    dateCapitalisation: '2026-11-29',
    auteurNom: 'Groupe Thématique Infrastructures PTF'
  },
  {
    id: 'MEAL-PTF-03',
    reference: 'MEAL/PTF/2026-03',
    volet: 'PARTENAIRES_PTF',
    acteurNom: 'Coopérations Bilatérales ESU & Résilience (UNICEF, Norvège, Canada, PAM)',
    acteurSigle: 'UNICEF / NOR / CAN / PAM',
    domaine: 'INFRA_ANFICT_CANTINES',
    periode: 'T4 2026',
    titreEvaluation: 'Coordination des appuis d’urgence (PDI, cantines & éducation accélérée)',
    constatEvaluation:
      'La duplication d’interventions dans certaines communes accessibles contrastait avec des angles morts dans les zones enclavées.',
    apprentissageCle:
      'La cartographie partagée SIGEA des écoles sinistrées et stocks critiques permet d’orienter les convois vers les communes sous-couvertes.',
    leconApprise:
      'Aligner 100 % des plans de réponse partenaires ESU et cantines sur la liste priorisée des communes à stock critique SIGEA.',
    recommandationAction:
      'Tenir une revue mensuelle ESU-Cantines basée sur les alertes de rupture issues du module Cantines & Logistique.',
    sourceEvidenceSigea: 'Veille ESU & CantinesDataService',
    impactMesure: 'Couverture ciblée de 100 000+ élèves PDI/Réfugiés et cantines critiques',
    niveauPriorite: 'STRATEGIQUE',
    statutAdoption: 'ARBITRAGE_REQUIS',
    responsableSuivi: 'Cluster Éducation PTF & Cellule ESU',
    dateCapitalisation: '2026-12-04',
    auteurNom: 'Coordination Humanitaire-Développement PTF'
  }
];

export class CamosMealService {
  static getLessons(): CamosMealLessonRecord[] {
    const existing = CamosCentralDbService.readCollection<CamosMealLessonRecord[]>(KEY_MEAL, []);
    if (existing.length > 0) return existing;
    CamosCentralDbService.writeCollection(KEY_MEAL, INITIAL_MEAL_LESSONS);
    return INITIAL_MEAL_LESSONS;
  }

  static addLesson(
    payload: {
      volet: MealActorVolet;
      acteurNom: string;
      acteurSigle: string;
      domaine: MealDomain;
      periode: string;
      titreEvaluation: string;
      constatEvaluation: string;
      apprentissageCle: string;
      leconApprise: string;
      recommandationAction: string;
      sourceEvidenceSigea: string;
      impactMesure: string;
      niveauPriorite: CamosMealLessonRecord['niveauPriorite'];
      responsableSuivi: string;
    },
    user: SIGEAUser
  ): CamosMealLessonRecord[] {
    const list = this.getLessons();
    const prefix = payload.volet === 'MINISTERES_ETAT' ? 'ETAT' : 'PTF';
    const nextNum = (list.filter((l) => l.volet === payload.volet).length + 1)
      .toString()
      .padStart(2, '0');
    const created: CamosMealLessonRecord = {
      id: `MEAL-${prefix}-${Date.now().toString(36).toUpperCase()}`,
      reference: `MEAL/${prefix}/${new Date().getFullYear()}-${nextNum}`,
      ...payload,
      statutAdoption: 'EN_DEPLOIEMENT',
      dateCapitalisation: new Date().toISOString().slice(0, 10),
      auteurNom: `${user.prenom} ${user.nom}`
    };
    const updated = [created, ...list];
    CamosCentralDbService.writeCollection(KEY_MEAL, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAPITALISATION_LECON_APPRISE_MEAL',
      entite: 'CAMOS_MEAL',
      entiteId: created.id,
      donneesApres: `[${created.volet}] ${created.reference} — ${created.titreEvaluation}`
    });
    return updated;
  }

  static updateAdoptionStatus(
    id: string,
    statutAdoption: MealAdoptionStatus,
    user: SIGEAUser
  ): CamosMealLessonRecord[] {
    const list = this.getLessons();
    const updated = list.map((item) => (item.id === id ? { ...item, statutAdoption } : item));
    CamosCentralDbService.writeCollection(KEY_MEAL, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'MAJ_STATUT_LECON_MEAL',
      entite: 'CAMOS_MEAL',
      entiteId: id,
      donneesApres: `Statut MEAL mis à jour : ${statutAdoption}`
    });
    return updated;
  }
}
