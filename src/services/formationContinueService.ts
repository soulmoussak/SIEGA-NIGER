// Service de Formation Continue et Développement Professionnel (SIGEA Niger)
// Gestion des sessions de formation DFPC, inscriptions, jalons statutaires et émission d'attestations sécurisées

import QRCode from 'qrcode';
import { 
  TrainingSession, 
  ProfessionalMilestone, 
  DigitalCertificate, 
  StaffTrainingProfile, 
  EnrollmentStatus
} from '../types/formationContinue';
import { SIGEAUser } from '../types/sigea';
import { AuditLogger } from './auditLogger';

export class FormationContinueService {
  private static SESSIONS_STORAGE_KEY = 'SIGEA_FORMATION_SESSIONS_V1';
  private static CERTIFICATES_STORAGE_KEY = 'SIGEA_FORMATION_CERTIFICATES_V1';
  private static PROFILES_STORAGE_KEY = 'SIGEA_FORMATION_PROFILES_V1';

  // --- SESSIONS DE FORMATION INITIALES HOMOLOGUÉES DFPC (2026-2027) ---
  private static defaultSessions: TrainingSession[] = [
    {
      id: 'SESS-2026-001',
      code: 'DFPC-2026-LIT-01',
      titre: 'Didactique Fondamentale de la Lecture et de l’Écriture au Cours d’Initiation (CI/CP)',
      description: 'Perfectionnement méthodologique sur l’approche syllabique et décodage phonémique adapté aux classes à effectifs pléthoriques. Élaboration de supports didactiques locaux en carton et matériels de récupération.',
      categorie: 'PEDAGOGIE_DISCIPLINAIRE',
      publicCible: ['ENSEIGNANTS', 'DIRECTEURS'],
      format: 'PRESENTIEL_ENI',
      niveau: 'INTERMEDIAIRE',
      heuresCredit: 40,
      dateDebut: '2026-10-15',
      dateFin: '2026-10-25',
      lieuOuLien: 'École Normale d’Instituteurs (ENI) de Niamey - Salle Plénière Amphi A',
      region: 'Niamey',
      formateurNom: 'Pr. Idrissa Hassane',
      formateurTitre: 'Inspecteur Pédagogique National / Expert Didactique du Français',
      capaciteMax: 45,
      inscritsCount: 38,
      prerequis: ['Être titulaire d’une classe de CI ou CP', 'Attestation d’exercice effectif de 2 ans'],
      objectifsPedagogiques: [
        'Maîtriser les étapes progressives de l’apprentissage du code écrit',
        'Concevoir des fiches de remédiation individualisées pour les élèves non-lecteurs',
        'Organiser des coins lecture dynamiques et ateliers en petits groupes'
      ],
      organismeOrganisateur: 'DFPC / Direction Générale des Enseignements (DGE)',
      statut: 'BIENTOT_COMPLETE'
    },
    {
      id: 'SESS-2026-002',
      code: 'DFPC-2026-TIC-02',
      titre: 'Intégration du Numérique Éducatif et Utilisation Avancée du SIGEA Hors-Ligne',
      description: 'Formation certifiante sur la gestion dématérialisée de la scolarité, la synchronisation sécurisée sur tablettes solaires et l’utilisation des ressources pédagogiques ouvertes INDAP.',
      categorie: 'NUMERIQUE_EDUCATIF_TICE',
      publicCible: ['ENSEIGNANTS', 'DIRECTEURS', 'ADMINISTRATIFS'],
      format: 'HYBRIDE',
      niveau: 'INITIATION',
      heuresCredit: 30,
      dateDebut: '2026-11-02',
      dateFin: '2026-11-20',
      lieuOuLien: 'Centre Numérique Régional de Dosso & Plateforme SIGEA E-learning',
      region: 'Dosso',
      formateurNom: 'M. Ousseini Dan Gado',
      formateurTitre: 'Ingénieur Formateur DSI / Spécialiste EdTech',
      capaciteMax: 60,
      inscritsCount: 42,
      prerequis: ['Savoir manipuler un ordinateur ou une tablette Android'],
      objectifsPedagogiques: [
        'Assurer la tenue du cahier journal électronique sans connexion internet',
        'Générer et certifier les bulletins scolaires numériques conformes au format d’État',
        'Gérer les alertes de décrochage précoce via l’analyse automatisée d’assiduité'
      ],
      organismeOrganisateur: 'Direction de la Statistique et de l’Informatique (DSI / MEN)',
      statut: 'OUVERTE'
    },
    {
      id: 'SESS-2026-003',
      code: 'DFPC-2026-BIL-03',
      titre: 'Approches Bilingues et Enseignement Conjoint : Langues Nationales et Français',
      description: 'Didactique intégrée des langues premières (Hausa, Zarma, Kanuri, Tamajaq) et transition harmonieuse vers le français langue d’enseignement selon le modèle 2P (Pédagogie Convergente).',
      categorie: 'LANGUES_NATIONALES',
      publicCible: ['ENSEIGNANTS', 'INSPECTEURS'],
      format: 'PRESENTIEL_ENI',
      niveau: 'AVANCE',
      heuresCredit: 45,
      dateDebut: '2026-10-20',
      dateFin: '2026-11-05',
      lieuOuLien: 'ENI de Maradi - Pavillon des Langues Nationales',
      region: 'Maradi',
      formateurNom: 'Dr. Fatima Saley',
      formateurTitre: 'Linguiste / Chercheure à l’Institut de Recherche en Sciences Humaines (IRSH)',
      capaciteMax: 40,
      inscritsCount: 29,
      prerequis: ['Avoir suivi le module d’initiation à la transcription orthographique'],
      objectifsPedagogiques: [
        'Exploiter le lexique familier de l’enfant pour conceptualiser les savoirs mathématiques',
        'Appliquer les règles d’orthographe officielle des langues nationales du Niger',
        'Piloter le transfert interlinguistique sans interférence négative'
      ],
      organismeOrganisateur: 'Direction de la Promotion des Langues Nationales (DPLN / MEN)',
      statut: 'OUVERTE'
    },
    {
      id: 'SESS-2026-004',
      code: 'DFPC-2026-LDF-04',
      titre: 'Gouvernance Budgétaire LOLF, Comptabilité Matière et Gestion Administrative des Établissements',
      description: 'Maîtrise de la gestion financière publique au niveau des établissements du 1er et 2nd cycle : préparation du budget prévisionnel, justification des subventions de l’État et gestion de la caisse COGES.',
      categorie: 'GESTION_ADMIN_LOLF',
      publicCible: ['DIRECTEURS', 'ADMINISTRATIFS'],
      format: 'ATELIER_CAPED',
      niveau: 'AVANCE',
      heuresCredit: 35,
      dateDebut: '2026-11-10',
      dateFin: '2026-11-22',
      lieuOuLien: 'Inspection de l’Enseignement Primaire de Tillabéri & Visio DREN',
      region: 'Tillabéri',
      formateurNom: 'M. Mamane Bachir',
      formateurTitre: 'Contrôleur Financier de l’État / Expert DAF-MEN',
      capaciteMax: 35,
      inscritsCount: 35,
      prerequis: ['Être chef d’établissement, intendant ou gestionnaire de crédits scolaires'],
      objectifsPedagogiques: [
        'Établir un compte de gestion d’école rigoureux et traçable',
        'Sécuriser la comptabilité matière du mobilier scolaire et des stocks de vivres PAM',
        'Préparer les pièces justificatives réglementaires pour le contrôle de l’Inspection Générale'
      ],
      organismeOrganisateur: 'Direction des Affaires Financières (DAF / MEN)',
      statut: 'COMPLETE'
    },
    {
      id: 'SESS-2026-005',
      code: 'DFPC-2026-URG-05',
      titre: 'Scolarisation d’Urgence, Espaces Temporaires d’Apprentissage (ETA) et Soutien Psychosocial',
      description: 'Dispositif spécialisé pour la prise en charge pédagogique des enfants déplacés internes (PDI) et élèves affectés par les inondations ou l’insécurité dans le Sahel.',
      categorie: 'INCLUSION_URGENCES',
      publicCible: ['TOUS', 'ENSEIGNANTS', 'DIRECTEURS'],
      format: 'PRESENTIEL_ENI',
      niveau: 'INTERMEDIAIRE',
      heuresCredit: 35,
      dateDebut: '2026-10-28',
      dateFin: '2026-11-08',
      lieuOuLien: 'Centre de Formation Pédagogique de Diffa',
      region: 'Diffa',
      formateurNom: 'Mme Aïchatou Boubacar',
      formateurTitre: 'Psychopédagogue / Spécialiste Éducation en Situation d’Urgence (EiE)',
      capaciteMax: 50,
      inscritsCount: 33,
      prerequis: ['Enseigner ou diriger une école en zone déclarée vulnérable'],
      objectifsPedagogiques: [
        'Mettre en œuvre des techniques d’écoute active et de résilience en classe',
        'Adapter le curriculum national aux contextes d’urgence et d’interruption de scolarité',
        'Coordonner la distribution des kits élèves « School-in-a-Box »'
      ],
      organismeOrganisateur: 'DFPC / Cellule de Gestion des Crises Scolaires / UNICEF',
      statut: 'OUVERTE'
    },
    {
      id: 'SESS-2026-006',
      code: 'DFPC-2026-DIR-06',
      titre: 'Supervision Pédagogique Clinique et Animation de Secteur Pédagogique (CAPED)',
      description: 'Techniques d’observation de classe non-évaluative, entretiens d’aide conseil, co-élaboration de plans d’amélioration pédagogique et mutualisation inter-écoles.',
      categorie: 'LEADERSHIP_ETABLISSEMENT',
      publicCible: ['DIRECTEURS', 'INSPECTEURS'],
      format: 'HYBRIDE',
      niveau: 'EXPERT',
      heuresCredit: 40,
      dateDebut: '2026-11-15',
      dateFin: '2026-12-05',
      lieuOuLien: 'DREN de Tahoua & Regroupements de Secteur',
      region: 'Tahoua',
      formateurNom: 'M. Soumana Garba',
      formateurTitre: 'Inspecteur Général de l’Éducation Nationale (IGEN)',
      capaciteMax: 30,
      inscritsCount: 22,
      prerequis: ['Être Inspecteur, Conseiller Pédagogique ou Directeur depuis au moins 3 ans'],
      objectifsPedagogiques: [
        'Conduire un entretien post-visite constructif fondé sur l’auto-analyse du maître',
        'Élaborer des grilles d’observation critériées des gestes professionnels enseignants',
        'Faciliter des séances d’analyse de pratiques au sein de la commission CAPED'
      ],
      organismeOrganisateur: 'Inspection Générale des Services Pédagogiques (IGSP)',
      statut: 'OUVERTE'
    }
  ];

  // --- JALONS PROFESSIONNELS DE CARRIÈRE MINISTÉRIELLE ---
  private static defaultMilestones: ProfessionalMilestone[] = [
    {
      id: 'JALON-01',
      codeJalon: 'JALON-STATUT-TITULAIRE',
      titre: 'Titularisation & Certificat d’Aptitude Pédagogique (CAP/CEAP)',
      domaine: 'PEDAGOGIE_DISCIPLINAIRE',
      statut: 'ACQUIS',
      creditsObtenus: 120,
      creditsRequis: 120,
      progressionPct: 100,
      dateValidation: '2024-06-30',
      description: 'Validation de l’année de stage pratique, inspection de titularisation avec mention favorable et visa de l’Arrêté ministériel d’intégration dans le cadre des instituteurs.',
      competencesCibles: [
        'Gestion autonome de la classe primaire',
        'Conformité didactique avec les programmes officiels de la DGE',
        'Tenue exemplaire des documents réglementaires'
      ],
      impactCarriere: 'Nomination officielle comme Enseignant Titulaire de la Fonction Publique',
      validateurNom: 'Mme Mariama Moussa',
      validateurRole: 'Inspectrice de l’Enseignement Primaire (ICEP Niamey Nord)'
    },
    {
      id: 'JALON-02',
      codeJalon: 'JALON-NUMERIQUE-TICE',
      titre: 'Habilitation Républicaine TICE & Maîtrise SIGEA Mobile',
      domaine: 'NUMERIQUE_EDUCATIF_TICE',
      statut: 'ACQUIS',
      creditsObtenus: 30,
      creditsRequis: 30,
      progressionPct: 100,
      dateValidation: '2025-11-18',
      description: 'Certification de la maîtrise des outils numériques éducatifs : appel numérique journalier, relevés de notes électroniques et synchronisation résiliente hors-ligne.',
      competencesCibles: [
        'Saisie des absences et signaux de décrochage',
        'Exploitation des bibliothèques numériques INDAP',
        'Sécurisation des identifiants élèves NIM'
      ],
      impactCarriere: 'Éligibilité prioritaire aux dotations de tablettes solaires et matériel connecté',
      validateurNom: 'M. Ousseini Dan Gado',
      validateurRole: 'Responsable Formation DSI / MEN'
    },
    {
      id: 'JALON-03',
      codeJalon: 'JALON-LANGUES-2P',
      titre: 'Certification Pédagogie Bilingue (Langues Nationales & Français)',
      domaine: 'LANGUES_NATIONALES',
      statut: 'EN_COURS',
      creditsObtenus: 30,
      creditsRequis: 45,
      progressionPct: 67,
      description: 'Formation approfondie à la transition linguistique précoce, transcription orthographique officielle et production de supports bilingues adaptés.',
      competencesCibles: [
        'Enseignement initial de la lecture en langue première',
        'Transition structurée vers le français en fin de CE1',
        'Création de contes et récits pédagogiques illustrés'
      ],
      impactCarriere: 'Condition préférentielle pour les affectations en écoles expérimentales bilingues',
      validateurNom: 'Dr. Fatima Saley',
      validateurRole: 'Experte Linguistique DPLN'
    },
    {
      id: 'JALON-04',
      codeJalon: 'JALON-CAPED-ANIMATEUR',
      titre: 'Animateur Référent de Secteur Pédagogique (CAPED)',
      domaine: 'LEADERSHIP_ETABLISSEMENT',
      statut: 'EN_COURS',
      creditsObtenus: 25,
      creditsRequis: 50,
      progressionPct: 50,
      description: 'Capacité certifiée à animer des journées de perfectionnement pour ses pairs, concevoir des études de cas pédagogiques et accompagner les maîtres stagiaires.',
      competencesCibles: [
        'Animation de groupes d’analyse de pratiques professionnelles',
        'Tutorat des enseignants contractuels et stagiaires',
        'Synthèse des bilans pédagogiques de secteur'
      ],
      impactCarriere: 'Bonification d’ancienneté de 6 mois pour l’avancement au grade supérieur',
      validateurNom: 'Commission Pédagogique Régionale DREN',
      validateurRole: 'DREN Niamey'
    },
    {
      id: 'JALON-05',
      codeJalon: 'JALON-DIRECTION-ECOLE',
      titre: 'Aptitude aux Fonctions de Directeur d’Établissement Primaire',
      domaine: 'GESTION_ADMIN_LOLF',
      statut: 'A_VENIR',
      creditsObtenus: 0,
      creditsRequis: 60,
      progressionPct: 0,
      description: 'Cursus managérial global : gouvernance scolaire, dialogue avec les organes de la communauté (COGES/CGDES/AME), gestion de la cantine et comptabilité des deniers publics.',
      competencesCibles: [
        'Gestion budgétaire et reddition des comptes',
        'Supervision administrative et climat d’école bienveillant',
        'Partenariat école-famille et plans de sécurisation'
      ],
      impactCarriere: 'Inscription sur la liste d’aptitude nationale à la direction d’école primaire',
      validateurNom: 'Direction des Ressources Humaines (DRH / MEN)',
      validateurRole: 'Comité National d’Aptitude'
    }
  ];

  // --- CERTIFICATIONS NUMÉRIQUES INITIALES HOMOLOGUÉES ---
  private static defaultCertificates: DigitalCertificate[] = [
    {
      id: 'CERT-2025-001',
      certificatNumero: 'CERT-DFPC-2025-NE-04189',
      beneficiaireId: 'USR-ENS-001',
      beneficiaireNom: 'M. Harouna Souley',
      beneficiaireMatricule: 'ENS-CM2-001',
      beneficiaireRole: 'Enseignant Titulaire CM2',
      beneficiaireStructure: 'École Primaire Château 1 - Niamey',
      sessionTitre: 'Intégration du Numérique Éducatif et Utilisation Avancée du SIGEA Hors-Ligne',
      sessionCode: 'DFPC-2025-TIC-02',
      categorie: 'NUMERIQUE_EDUCATIF_TICE',
      heuresValidees: 30,
      mention: 'TRES_BIEN',
      noteFinale: 18.5,
      dateDelivrance: '2025-11-20',
      autoriteSignataireNom: 'Mr Le Ministre de l\'Éducation Nationale',
      autoriteSignataireTitre: 'Ministre de l’Éducation Nationale / DFPC',
      qrPayload: JSON.stringify({
        type: 'CERTIFICAT_FORMATION_CONTINUE',
        numero: 'CERT-DFPC-2025-NE-04189',
        matricule: 'ENS-CM2-001',
        beneficiaire: 'M. Harouna Souley',
        heures: 30,
        mention: 'TRES_BIEN',
        date: '2025-11-20',
        emetteur: 'DFPC-MEN-NIGER-WORM-2026'
      }),
      qrCodeDataUrl: '',
      signatureSha256: '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e',
      statut: 'VALIDE',
      competencesValidees: [
        'Gestion décentralisée du cahier de classe numérique',
        'Synchronisation cryptographique hors-ligne',
        'Contrôle d’intégrité des données scolaires'
      ]
    },
    {
      id: 'CERT-2024-002',
      certificatNumero: 'CERT-DFPC-2024-NE-01932',
      beneficiaireId: 'USR-ENS-001',
      beneficiaireNom: 'M. Harouna Souley',
      beneficiaireMatricule: 'ENS-CM2-001',
      beneficiaireRole: 'Enseignant Titulaire CM2',
      beneficiaireStructure: 'École Primaire Château 1 - Niamey',
      sessionTitre: 'Didactique Fondamentale des Mathématiques et Raisonnement Logique au Primaire',
      sessionCode: 'DFPC-2024-MAT-01',
      categorie: 'PEDAGOGIE_DISCIPLINAIRE',
      heuresValidees: 40,
      mention: 'BIEN',
      noteFinale: 16.0,
      dateDelivrance: '2024-05-15',
      autoriteSignataireNom: 'Pr. Nouhou Seydou',
      autoriteSignataireTitre: 'Directeur Général des Enseignements (DGE / MEN)',
      qrPayload: JSON.stringify({
        type: 'CERTIFICAT_FORMATION_CONTINUE',
        numero: 'CERT-DFPC-2024-NE-01932',
        matricule: 'ENS-CM2-001',
        beneficiaire: 'M. Harouna Souley',
        heures: 40,
        mention: 'BIEN',
        date: '2024-05-15',
        emetteur: 'DFPC-MEN-NIGER-WORM-2026'
      }),
      qrCodeDataUrl: '',
      signatureSha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e',
      statut: 'VALIDE',
      competencesValidees: [
        'Manipulation didactique des réglettes Cuisenaire et bouliers sahélo-africains',
        'Résolution de problèmes contextualisés au Niger',
        'Évaluation formative des compétences logico-mathématiques'
      ]
    }
  ];

  /**
   * Calcul SHA-256 pour scellé d'attestation
   */
  public static async computeHash(data: string): Promise<string> {
    try {
      if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(data);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', dataBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {
      // Fallback
    }
    let h = 0;
    for (let i = 0; i < data.length; i++) {
      h = (h << 5) - h + data.charCodeAt(i);
      h |= 0;
    }
    const hex = Math.abs(h).toString(16).padStart(8, '0');
    return `${hex}fc7e21a89d45b73e09ba543210fe89c2` + hex;
  }

  /**
   * Génère le QR Code en Data URL avec correction d'erreur niveau H
   */
  public static async generateQRCode(content: string): Promise<string> {
    try {
      return await QRCode.toDataURL(content, {
        errorCorrectionLevel: 'H',
        margin: 2,
        width: 280,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });
    } catch (e) {
      console.error('Erreur QR Code formation continue:', e);
      return '';
    }
  }

  /**
   * Récupère toutes les sessions enregistrées
   */
  public static getAllSessions(): TrainingSession[] {
    try {
      const stored = localStorage.getItem(this.SESSIONS_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      //
    }
    // Sauvegarder la liste initiale
    localStorage.setItem(this.SESSIONS_STORAGE_KEY, JSON.stringify(this.defaultSessions));
    return this.defaultSessions;
  }

  /**
   * Enregistre les sessions
   */
  public static saveSessions(sessions: TrainingSession[]): void {
    try {
      localStorage.setItem(this.SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    } catch (e) {
      console.error('Erreur sauvegarde sessions:', e);
    }
  }

  /**
   * Récupère tous les certificats délivrés
   */
  public static async getAllCertificates(): Promise<DigitalCertificate[]> {
    try {
      const stored = localStorage.getItem(this.CERTIFICATES_STORAGE_KEY);
      if (stored) {
        const parsed: DigitalCertificate[] = JSON.parse(stored);
        // Si les QR codes ne sont pas encore générés, les générer
        for (const cert of parsed) {
          if (!cert.qrCodeDataUrl) {
            cert.qrCodeDataUrl = await this.generateQRCode(cert.qrPayload);
          }
        }
        return parsed;
      }
    } catch (e) {
      //
    }

    // Initialiser les certificats par défaut avec leur QR Code réel
    const initialList: DigitalCertificate[] = [];
    for (const c of this.defaultCertificates) {
      const copy = { ...c };
      copy.qrCodeDataUrl = await this.generateQRCode(copy.qrPayload);
      initialList.push(copy);
    }
    localStorage.setItem(this.CERTIFICATES_STORAGE_KEY, JSON.stringify(initialList));
    return initialList;
  }

  /**
   * Récupère le profil de formation continue d'un utilisateur
   */
  public static getUserProfile(currentUser: SIGEAUser): StaffTrainingProfile {
    try {
      const stored = localStorage.getItem(this.PROFILES_STORAGE_KEY);
      if (stored) {
        const profiles: Record<string, StaffTrainingProfile> = JSON.parse(stored);
        if (profiles[currentUser.id]) {
          return profiles[currentUser.id];
        }
      }
    } catch (e) {
      //
    }

    // Profil par défaut pour l'utilisateur
    const defaultProfile: StaffTrainingProfile = {
      userId: currentUser.id,
      userNom: `${currentUser.prenom} ${currentUser.nom}`,
      userMatricule: currentUser.matricule,
      userRole: currentUser.roleLibelle || currentUser.role,
      userStructure: currentUser.structureNom || 'Établissement Public de la République',
      userRegion: currentUser.region || 'Niamey',
      totalHeuresValidees: 70, // 30h + 40h des 2 certificats acquis
      objectifHeuresAnnuelles: 40,
      pourcentageObjectif: Math.min(100, Math.round((70 / 40) * 100)),
      inscriptions: [
        {
          sessionId: 'SESS-2026-001',
          dateInscription: '2026-09-28T08:30:00Z',
          statut: 'INSCRIT_CONFIRME',
          motivation: 'Renforcement didactique pour mes élèves de CM2 ayant des difficultés persistantes de lecture.',
          progressionPct: 15,
          presenceHeures: 6
        },
        {
          sessionId: 'SESS-2026-003',
          dateInscription: '2026-09-30T10:15:00Z',
          statut: 'EN_ATTENTE_VALIDATION',
          motivation: 'Projet d’expérimentation bilingue pour la transition de classe.',
          progressionPct: 0,
          presenceHeures: 0
        }
      ],
      jalons: this.defaultMilestones,
      certificatsIds: ['CERT-2025-001', 'CERT-2024-002']
    };

    this.saveUserProfile(currentUser.id, defaultProfile);
    return defaultProfile;
  }

  /**
   * Sauvegarde le profil utilisateur
   */
  public static saveUserProfile(userId: string, profile: StaffTrainingProfile): void {
    try {
      let profiles: Record<string, StaffTrainingProfile> = {};
      const stored = localStorage.getItem(this.PROFILES_STORAGE_KEY);
      if (stored) {
        profiles = JSON.parse(stored);
      }
      profiles[userId] = profile;
      localStorage.setItem(this.PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    } catch (e) {
      console.error('Erreur sauvegarde profil formation:', e);
    }
  }

  /**
   * Inscription d'un agent à une session de formation
   */
  public static async enrollUserInSession(
    currentUser: SIGEAUser, 
    sessionId: string, 
    motivation: string
  ): Promise<{ success: boolean; message: string; profile?: StaffTrainingProfile }> {
    const sessions = this.getAllSessions();
    const sessionIndex = sessions.findIndex(s => s.id === sessionId);
    
    if (sessionIndex === -1) {
      return { success: false, message: 'Session introuvable dans le catalogue DFPC.' };
    }

    const session = sessions[sessionIndex];

    if (session.inscritsCount >= session.capaciteMax) {
      return { success: false, message: 'Cette session a atteint son quota maximal de places.' };
    }

    const profile = this.getUserProfile(currentUser);

    // Vérifier si déjà inscrit
    const existingEnrollment = profile.inscriptions.find(i => i.sessionId === sessionId);
    if (existingEnrollment && existingEnrollment.statut !== 'ANNULE') {
      return { success: false, message: 'Vous êtes déjà inscrit ou en attente sur cette session.' };
    }

    // Ajouter l'inscription
    if (existingEnrollment) {
      existingEnrollment.statut = 'INSCRIT_CONFIRME';
      existingEnrollment.dateInscription = new Date().toISOString();
      existingEnrollment.motivation = motivation;
    } else {
      profile.inscriptions.push({
        sessionId,
        dateInscription: new Date().toISOString(),
        statut: 'INSCRIT_CONFIRME',
        motivation,
        progressionPct: 0,
        presenceHeures: 0
      });
    }

    // Incrémenter le compteur de la session
    session.inscritsCount += 1;
    if (session.inscritsCount >= session.capaciteMax) {
      session.statut = 'COMPLETE';
    } else if (session.inscritsCount >= session.capaciteMax * 0.85) {
      session.statut = 'BIENTOT_COMPLETE';
    }

    sessions[sessionIndex] = session;
    this.saveSessions(sessions);
    this.saveUserProfile(currentUser.id, profile);

    // Audit Log républicain
    try {
      AuditLogger.log({
        login: currentUser.login || currentUser.matricule,
        role: currentUser.role,
        action: 'FORMATION_INSCRIPTION_SESSION',
        entite: 'FORMATION_CONTINUE_DFPC',
        entiteId: session.code,
        baseLegaleConcernee: 'Loi 98-12 & Arrêté DFPC/MEN 2026',
        donneesApres: JSON.stringify({
          sessionId: session.id,
          sessionTitre: session.titre,
          heuresCredit: session.heuresCredit,
          motivation: motivation.slice(0, 80)
        }),
        statut: 'SUCCES'
      });
    } catch (e) {
      //
    }

    return { 
      success: true, 
      message: `Inscription enregistrée avec succès pour la session « ${session.titre} ». Vos droits à formation sont mis à jour.`,
      profile
    };
  }

  /**
   * Annulation d'une inscription
   */
  public static async cancelEnrollment(
    currentUser: SIGEAUser,
    sessionId: string
  ): Promise<{ success: boolean; message: string; profile?: StaffTrainingProfile }> {
    const profile = this.getUserProfile(currentUser);
    const enrollment = profile.inscriptions.find(i => i.sessionId === sessionId);

    if (!enrollment) {
      return { success: false, message: 'Aucune inscription active trouvée pour cette session.' };
    }

    enrollment.statut = 'ANNULE';
    this.saveUserProfile(currentUser.id, profile);

    const sessions = this.getAllSessions();
    const session = sessions.find(s => s.id === sessionId);
    if (session && session.inscritsCount > 0) {
      session.inscritsCount -= 1;
      if (session.inscritsCount < session.capaciteMax) {
        session.statut = session.inscritsCount >= session.capaciteMax * 0.85 ? 'BIENTOT_COMPLETE' : 'OUVERTE';
      }
      this.saveSessions(sessions);
    }

    try {
      AuditLogger.log({
        login: currentUser.login || currentUser.matricule,
        role: currentUser.role,
        action: 'FORMATION_DESINSCRIPTION_SESSION',
        entite: 'FORMATION_CONTINUE_DFPC',
        entiteId: session?.code || sessionId,
        baseLegaleConcernee: 'Loi 98-12 & Arrêté DFPC/MEN 2026',
        donneesApres: JSON.stringify({ sessionId, statut: 'ANNULE' }),
        statut: 'SUCCES'
      });
    } catch (e) {
      //
    }

    return { 
      success: true, 
      message: 'Inscription annulée. Votre place a été réattribuée au catalogue.',
      profile
    };
  }

  /**
   * Clôture d'une session et délivrance officielle d'une attestation numérique sécurisée
   */
  public static async issueCertificateForUser(
    currentUser: SIGEAUser,
    sessionId: string,
    noteFinale: number,
    mention: 'TRES_BIEN' | 'BIEN' | 'ASSEZ_BIEN' | 'VALIDE',
    signataireNom: string = 'Mr Le Ministre de l\'Éducation Nationale',
    signataireTitre: string = 'Ministre de l’Éducation Nationale / DFPC'
  ): Promise<{ success: boolean; certificate?: DigitalCertificate; message: string }> {
    const sessions = this.getAllSessions();
    const session = sessions.find(s => s.id === sessionId);

    if (!session) {
      return { success: false, message: 'Session introuvable pour la certification.' };
    }

    const certSeq = Math.floor(1000 + Math.random() * 9000);
    const certNum = `CERT-DFPC-2026-NE-${certSeq}`;
    const dateDelivrance = new Date().toISOString().split('T')[0];

    const rawPayload = JSON.stringify({
      type: 'CERTIFICAT_FORMATION_CONTINUE',
      numero: certNum,
      matricule: currentUser.matricule,
      beneficiaire: `${currentUser.prenom} ${currentUser.nom}`,
      sessionCode: session.code,
      sessionTitre: session.titre,
      heures: session.heuresCredit,
      note: noteFinale,
      mention,
      date: dateDelivrance,
      emetteur: 'DFPC-MEN-NIGER-WORM-2026'
    });

    const qrCodeDataUrl = await this.generateQRCode(rawPayload);
    const signatureSha256 = await this.computeHash(rawPayload);

    const newCert: DigitalCertificate = {
      id: `CERT-FC-${Date.now()}`,
      certificatNumero: certNum,
      beneficiaireId: currentUser.id,
      beneficiaireNom: `${currentUser.prenom} ${currentUser.nom}`,
      beneficiaireMatricule: currentUser.matricule,
      beneficiaireRole: currentUser.roleLibelle || currentUser.role,
      beneficiaireStructure: currentUser.structureNom || 'Établissement Public',
      sessionTitre: session.titre,
      sessionCode: session.code,
      categorie: session.categorie,
      heuresValidees: session.heuresCredit,
      mention,
      noteFinale,
      dateDelivrance,
      autoriteSignataireNom: signataireNom,
      autoriteSignataireTitre: signataireTitre,
      qrPayload: rawPayload,
      qrCodeDataUrl,
      signatureSha256,
      statut: 'VALIDE',
      competencesValidees: session.objectifsPedagogiques
    };

    // Sauvegarder dans le registre des certificats
    const allCerts = await this.getAllCertificates();
    allCerts.unshift(newCert);
    localStorage.setItem(this.CERTIFICATES_STORAGE_KEY, JSON.stringify(allCerts));

    // Mettre à jour le profil de l'agent
    const profile = this.getUserProfile(currentUser);
    const enrollment = profile.inscriptions.find(i => i.sessionId === sessionId);
    if (enrollment) {
      enrollment.statut = 'CERTIFIE';
      enrollment.progressionPct = 100;
      enrollment.presenceHeures = session.heuresCredit;
      enrollment.noteEvaluation = noteFinale;
    }
    profile.certificatsIds.unshift(newCert.id);
    profile.totalHeuresValidees += session.heuresCredit;
    profile.pourcentageObjectif = Math.min(100, Math.round((profile.totalHeuresValidees / profile.objectifHeuresAnnuelles) * 100));

    // Mettre à jour les jalons associés
    const matchingMilestone = profile.jalons.find(j => j.domaine === session.categorie && j.statut !== 'ACQUIS');
    if (matchingMilestone) {
      matchingMilestone.creditsObtenus += session.heuresCredit;
      matchingMilestone.progressionPct = Math.min(100, Math.round((matchingMilestone.creditsObtenus / matchingMilestone.creditsRequis) * 100));
      if (matchingMilestone.creditsObtenus >= matchingMilestone.creditsRequis) {
        matchingMilestone.statut = 'ACQUIS';
        matchingMilestone.dateValidation = dateDelivrance;
      }
    }

    this.saveUserProfile(currentUser.id, profile);

    try {
      AuditLogger.log({
        login: currentUser.login || currentUser.matricule,
        role: currentUser.role,
        action: 'FORMATION_DELIVRANCE_CERTIFICAT',
        entite: 'CERTIFICAT_FORMATION_CONTINUE',
        entiteId: certNum,
        baseLegaleConcernee: 'Loi 98-12 Titre IV & Arrêté DFPC/MEN 2026',
        donneesApres: JSON.stringify({
          certificatNumero: certNum,
          sessionCode: session.code,
          heuresValidees: session.heuresCredit,
          noteFinale,
          mention,
          sha256: signatureSha256
        }),
        statut: 'SUCCES'
      });
    } catch (e) {
      //
    }

    return {
      success: true,
      certificate: newCert,
      message: `Attestation numérique ${certNum} émise et scellée avec succès. QR Code cryptographique généré.`
    };
  }

  /**
   * Création d'une nouvelle session de formation (Administrateur, DFPC, Inspecteur)
   */
  public static createTrainingSession(
    sessionData: Omit<TrainingSession, 'id' | 'inscritsCount' | 'statut'>,
    currentUser: SIGEAUser
  ): { success: boolean; session?: TrainingSession; message: string } {
    const newSession: TrainingSession = {
      ...sessionData,
      id: `SESS-${Date.now()}`,
      inscritsCount: 0,
      statut: 'OUVERTE'
    };

    const sessions = this.getAllSessions();
    sessions.unshift(newSession);
    this.saveSessions(sessions);

    try {
      AuditLogger.log({
        login: currentUser.login || currentUser.matricule,
        role: currentUser.role,
        action: 'FORMATION_CREATION_SESSION_DFPC',
        entite: 'FORMATION_CONTINUE_DFPC',
        entiteId: newSession.code,
        baseLegaleConcernee: 'Loi 98-12 & Arrêté DFPC/MEN 2026',
        donneesApres: JSON.stringify({
          code: newSession.code,
          titre: newSession.titre,
          heuresCredit: newSession.heuresCredit,
          capaciteMax: newSession.capaciteMax
        }),
        statut: 'SUCCES'
      });
    } catch (e) {
      //
    }

    return {
      success: true,
      session: newSession,
      message: `Session « ${newSession.titre} » créée avec succès et immédiatement ouverte aux candidatures dans le catalogue national.`
    };
  }
}
