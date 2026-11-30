import React, { useState, useEffect } from "react";
import {
  Building2,
  School,
  MapPin,
  FileText,
  Users,
  GraduationCap,
  BookOpen,
  Shield,
  Heart,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Search,
  Filter,
  Download,
  Printer,
  Share2,
  FileCheck2,
  Sparkles,
  Clock,
  ChevronRight,
  Activity,
  Briefcase,
  Stethoscope,
  PhoneCall,
  BadgeCheck,
  Layers,
  X,
  QrCode,
  Eye,
  Cpu,
  Flame,
  Compass,
  DollarSign,
  Radio,
  FileDown,
  BarChart3,
  Package,
  Tablet,
  BrainCircuit,
} from "lucide-react";
import { SIGEAUser } from "../../types/sigea";
import { useSahelianTheme } from "../../context/ThemeContext";
import {
  ETABLISSEMENTS_DETAILLES_DATA,
  FicheDetailleeEtablissement,
  DossierCompletClasse,
  DossierEleveClasse,
  EnseignantClasseDossier,
  EquipementClasse,
  InspectionVisite,
  LivreAttribue,
  FichePreparationLecon,
} from "../../data/etablissementsDetailData";
import { AuditLogger } from "../../services/auditLogger";
import { EtablissementPdfExportService } from "../../services/etablissementPdfExportService";
import { MinisterialPdfExportService } from "../../utils/ministerialPdfExport";
import { SigeaOrganigrammeGovernanceService } from "../../services/sigeaOrganigrammeGovernanceService";
import { MinisterialExportButton } from "../common/MinisterialExportButton";
import { EtablissementsAnalyticsDashboard } from "./EtablissementsAnalyticsDashboard";
import { EtablissementSanteScolaire } from "./etablissements/EtablissementSanteScolaire";
import { EtablissementInventaireMobilier } from "./etablissements/EtablissementInventaireMobilier";
import { EtablissementBibliothequeManuels } from "./etablissements/EtablissementBibliothequeManuels";
import { EtablissementBibliothequeNumerique } from "./etablissements/EtablissementBibliothequeNumerique";
import { EtablissementGestionFinanciere } from "./etablissements/EtablissementGestionFinanciere";
import { PredictiveDemographicDashboard } from "./PredictiveDemographicDashboard";
import {
  ELEVES_INITIAL_PAR_ETAB,
  INVENTAIRE_INITIAL_PAR_ETAB,
  PHARMACIE_INITIALE_PAR_ETAB,
  CAMPAGNES_VACCINATION,
  EquipementMobilierItem,
  FicheMedicaleEleve,
  PharmacieUrgenceItem,
} from "../../data/etablissementsSanteInventaireData";
import {
  ModalEtablissement,
  ModalClasse,
  ModalEleve,
  ModalEnseignant,
  ModalEquipement,
  ModalInspection,
} from "./etablissements/EtablissementModals";
import {
  ModalStaff,
  ModalCoges,
  ModalSecuriteSante,
  ModalInnovation,
} from "./etablissements/EtablissementModalsPart2";
interface ModuleEtablissementsProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}
export const ModuleEtablissements: React.FC<ModuleEtablissementsProps> = ({
  currentUser,
  activeSubModule,
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  /* Liste des établissements avec état local pour les modifications (ajouts de livres, préparations, etc.) */
  const [etablissements, setEtablissements] = useState<
    FicheDetailleeEtablissement[]
  >(ETABLISSEMENTS_DETAILLES_DATA);
  const [selectedEtabId, setSelectedEtabId] = useState<string>(
    ETABLISSEMENTS_DETAILLES_DATA[0].id,
  );
  const [selectedClasseId, setSelectedClasseId] = useState<string>(
    ETABLISSEMENTS_DETAILLES_DATA[0].classes[0]?.id || "",
  );

  /* Onglet interne de la fiche établissement */
  const [activeTab, setActiveTab] = useState<
    | "FICHE_GENERALE"
    | "CLASSES"
    | "SANTE_SCOLAIRE"
    | "INVENTAIRE_MOBILIER"
    | "BIBLIOTHEQUE_MANUELS"
    | "BIBLIOTHEQUE_NUMERIQUE"
    | "GESTION_FINANCIERE"
    | "LIVRES_PREP"
    | "ADMIN_STAFF"
    | "COGES"
    | "SECURITE_SANTE"
    | "INNOVATIONS"
    | "ANALYTICS"
    | "PREDICTIF_IA"
  >("FICHE_GENERALE");

  /* Données de Santé Scolaire et Inventaire Mobilier par établissement */
  const [allElevesMedical, setAllElevesMedical] = useState<
    Record<string, FicheMedicaleEleve[]>
  >(ELEVES_INITIAL_PAR_ETAB);
  const [allInventaires, setAllInventaires] = useState<
    Record<string, EquipementMobilierItem[]>
  >(INVENTAIRE_INITIAL_PAR_ETAB);
  const [allPharmacies, setAllPharmacies] = useState<
    Record<string, PharmacieUrgenceItem[]>
  >(PHARMACIE_INITIALE_PAR_ETAB);
  const [campagnesVaccination, setCampagnesVaccination] = useState(
    CAMPAGNES_VACCINATION,
  );

  /* Gestion des Modales interactives de saisie */
  type ActiveModalType =
    | "NONE"
    | "ADD_ETABLISSEMENT"
    | "EDIT_ETABLISSEMENT"
    | "ADD_CLASSE"
    | "ADD_ELEVE"
    | "ADD_ENSEIGNANT"
    | "ADD_EQUIPEMENT"
    | "ADD_INSPECTION"
    | "ADD_STAFF"
    | "EDIT_COGES"
    | "EDIT_SECURITE_SANTE"
    | "ADD_INNOVATION";
  const [activeModal, setActiveModal] = useState<ActiveModalType>("NONE");

  /* Filtres de recherche avec cloisonnement territorial strict */
  const perimetreRegional = SigeaOrganigrammeGovernanceService.getPerimetreRegional(currentUser);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRegion, setFilterRegion] = useState(
    perimetreRegional.estStrictementLimite && perimetreRegional.regionImposee
      ? perimetreRegional.regionImposee
      : "TOUTES"
  );
  const [filterType, setFilterType] = useState("TOUS");
  const [filterSourceFinancement, setFilterSourceFinancement] =
    useState("TOUTES");

  useEffect(() => {
    const perim = SigeaOrganigrammeGovernanceService.getPerimetreRegional(currentUser);
    if (perim.estStrictementLimite && perim.regionImposee) {
      setFilterRegion(perim.regionImposee);
    }
  }, [currentUser]);

  /* Modal d'attribution de livre */
  const [showAddLivreModal, setShowAddLivreModal] = useState(false);
  const [livreForm, setLivreForm] = useState({
    eleveId: "",
    titreLivre: 'Manuel de Français CI/CP"Les Champions du Sahel"',
    matiere: "Français & Lecture",
    codeInventaire: `INV-BK-${Date.now().toString().slice(-5)}`,
    enseignantMatricule: "",
    enseignantNom: "",
    etatLivre: "NEUF" as "NEUF" | "BON_ETAT" | "USAGE" | "A_RENOUVELER",
  });

  /* Modal de préparation de cours */
  const [showPrepModal, setShowPrepModal] = useState(false);
  const [prepForm, setPrepForm] = useState({
    matiere: "Calcul & Mathématiques",
    titreLecon: "Numération décimale et fractions simples",
    objectifs:
      "L'élève sera capable d'identifier et d'ordonner les fractions de dénominateur inférieur à 10.",
    dureeMinutes: 45,
    materiel: "Tableau triptyque, réglettes Cuisenaire, ardoises individuelles",
    deroulement:
      "Phase 1: Rappel (5 min) - Phase 2: Manipulation concrète (15 min) - Phase 3: Synthèse et exercices d'application (25 min)",
    evaluation: "Trois exercices sur ardoise + problème écrit",
  });

  /* Notification Toast */
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  /* Vue élève pour les livres */
  const [selectedElevePourLivres, setSelectedElevePourLivres] =
    useState<string>("TOUS");

  /* Synchronisation avec sous-module Sidebar */
  useEffect(() => {
    if (activeSubModule === "etab_fiches") {
      setActiveTab("FICHE_GENERALE");
    } else if (activeSubModule === "etab_classes") {
      setActiveTab("CLASSES");
    } else if (activeSubModule === "etab_sante") {
      setActiveTab("SANTE_SCOLAIRE");
    } else if (activeSubModule === "etab_inventaire") {
      setActiveTab("INVENTAIRE_MOBILIER");
    } else if (activeSubModule === "etab_biblio") {
      setActiveTab("BIBLIOTHEQUE_MANUELS");
    } else if (activeSubModule === "etab_biblio_num") {
      setActiveTab("BIBLIOTHEQUE_NUMERIQUE");
    } else if (activeSubModule === "etab_finances") {
      setActiveTab("GESTION_FINANCIERE");
    } else if (activeSubModule === "etab_livres") {
      setActiveTab("BIBLIOTHEQUE_MANUELS");
    } else if (activeSubModule === "etab_coges_secu") {
      setActiveTab("COGES");
    } else if (activeSubModule === "etab_analytics") {
      setActiveTab("ANALYTICS");
    }
  }, [activeSubModule]);

  /* Établissement sélectionné */
  const currentEtab =
    etablissements.find((e) => e.id === selectedEtabId) || etablissements[0] || ETABLISSEMENTS_DETAILLES_DATA[0];

  /* Action d'exportation officielle PDF */
  const handleExportPdf = async () => {
    try {
      if (!currentEtab) return;
      EtablissementPdfExportService.exportFicheCompletePdf(
        currentEtab,
        currentUser,
      );
      await AuditLogger.log({
        login: currentUser.login,
        role: currentUser.role,
        action: "EXPORT_PDF_FICHE_OFFICIELLE_ETABLISSEMENT",
        entite: "FICHE_ETABLISSEMENT",
        entiteId: currentEtab.codeUEI,
        baseLegaleConcernee: "Arrêté n° 0117/MEN/SG - Titre I Art. 1.7",
        donneesApres: JSON.stringify({
          uei: currentEtab.codeUEI,
          nom: currentEtab.nom,
          timestamp: new Date().toISOString(),
        }),
        statut: "SUCCES",
      });
      setToastMessage(
        `Dossier d'archivage officiel de "${currentEtab.nom}" exporté en PDF.`,
      );
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err) {
      console.error(err);
      setToastMessage("Erreur lors de la génération du PDF.");
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  /* Action d'exportation officielle du registre national complet */
  const handleExportRegistreNationalPdf = () => {
    try {
      MinisterialPdfExportService.exportTableToPdf({
        title: "Répertoire National des Établissements Scolaires",
        subtitle: `Extraction officielle SIGEA-MEN Niger · ${filteredEtablissements.length} établissements répertoriés`,
        category: "REGISTRE OFFICIEL WORM - CHANCELLERIE MEN",
        legalBase: "Loi N° 98-12 d'Orientation du Système Éducatif & Décret N° 2021-349/PRN",
        themeColor: "EMERAUDE",
        columns: [
          { header: "CODE UEI", key: "codeUEI", width: 1.3 },
          { header: "NOM ÉTABLISSEMENT", key: "nom", width: 2.8 },
          { header: "TYPE", key: "typeEtablissement", width: 1.2 },
          { header: "RÉGION", key: "region", width: 1.2, format: (_v, r) => r.localisation?.region || '-' },
          { header: "COMMUNE", key: "commune", width: 1.2, format: (_v, r) => r.localisation?.commune || '-' },
          { header: "STATUT", key: "fondateur", width: 1.2, format: (_v, r) => r.fondateur?.qualite || 'PUBLIC' },
          { header: "ÉLÈVES", key: "totalEleves", align: "right", width: 0.9, format: (_v, r) => String(r.effectifsConsolides?.eleves?.total || 0) },
          { header: "ENSEIGNANTS", key: "totalEnseignants", align: "right", width: 0.9, format: (_v, r) => String(r.effectifsConsolides?.enseignants?.total || 0) },
          { header: "CLASSES", key: "totalClasses", align: "right", width: 0.8, format: (_v, r) => String(r.classes?.length || 0) },
        ],
        data: filteredEtablissements,
        metrics: [
          { label: "Établissements", value: filteredEtablissements.length },
          { label: "Total Élèves", value: filteredEtablissements.reduce((s, e) => s + (e.effectifsConsolides?.eleves?.total || 0), 0) },
          { label: "Total Enseignants", value: filteredEtablissements.reduce((s, e) => s + (e.effectifsConsolides?.enseignants?.total || 0), 0) },
          { label: "Classes & Groupes", value: filteredEtablissements.reduce((s, e) => s + (e.classes?.length || 0), 0) },
        ],
        notes: [
          "Document officiel certifié généré par le Système Intégré de Gestion de l'Éducation et des Apprentissages (SIGEA-MEN Niger).",
          "Les identifiants UEI sont des clés souveraines protégées contre toute altération par empreinte cryptographique WORM.",
          "Conformité stricte avec les normes de Chancellerie de la République du Niger et le Décret N° 2021-349/PRN."
        ],
        includeSeal: true,
        includeSignature: true,
        signataireTitre: "Le Directeur Général des Enseignements (DGE)",
        signataireAutorite: "Pr. Amadou MOUSSA",
        filename: `REGISTRE_OFFICIEL_ETABLISSEMENTS_MEN_${new Date().toISOString().split('T')[0]}`
      });
      setToastMessage("Registre officiel complet des établissements exporté en PDF conforme MEN.");
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err) {
      console.error(err);
      setToastMessage("Erreur lors de l'exportation du registre.");
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  /* Classe sélectionnée */
  const currentClasse =
    currentEtab?.classes?.find((c) => c.id === selectedClasseId) ||
    currentEtab?.classes?.[0] ||
    null;

  /* Mettre à jour la classe par défaut si on change d'établissement */
  useEffect(() => {
    if (
      currentEtab &&
      currentEtab.classes &&
      currentEtab.classes.length > 0 &&
      !currentEtab.classes.some((c) => c.id === selectedClasseId)
    ) {
      setSelectedClasseId(currentEtab.classes[0].id);
    }
  }, [selectedEtabId, currentEtab]);

  /* Mettre à jour l'enseignant par défaut pour le formulaire d'attribution */
  useEffect(() => {
    if (currentClasse && currentClasse.enseignants && currentClasse.enseignants.length > 0) {
      setLivreForm((prev) => ({
        ...prev,
        enseignantMatricule: currentClasse.enseignants[0].matricule,
        enseignantNom: `${currentClasse.enseignants[0].prenom} ${currentClasse.enseignants[0].nom}`,
      }));
    }
  }, [currentClasse]);

  /* Filtrage des établissements */
  const filteredEtablissements = etablissements.filter((etab) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      (etab.nom && etab.nom.toLowerCase().includes(q)) ||
      (etab.codeUEI && etab.codeUEI.toLowerCase().includes(q)) ||
      (etab.localisation?.commune && etab.localisation.commune.toLowerCase().includes(q)) ||
      (etab.localisation?.village && etab.localisation.village.toLowerCase().includes(q));
    const matchRegion =
      perimetreRegional.estStrictementLimite && perimetreRegional.regionImposee
        ? etab.localisation?.region === perimetreRegional.regionImposee
        : filterRegion === "TOUTES" || etab.localisation?.region === filterRegion;
    const matchType =
      filterType === "TOUS" || etab.typeEtablissement === filterType;
    const matchSource =
      filterSourceFinancement === "TOUTES" ||
      (etab.sourcesFinancement && etab.sourcesFinancement.some((s) => s.source === filterSourceFinancement));
    return Boolean(matchSearch && matchRegion && matchType && matchSource);
  });

  /* Action d'attribution de livre */
  const handleAssignLivre = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClasse) return;
    const eleve = currentClasse.eleves.find(
      (el) => el.id === livreForm.eleveId,
    );
    const eleveNom = eleve ? `${eleve.prenom} ${eleve.nom}` : "Élève";
    const newLivre: LivreAttribue = {
      id: `LIV-${Date.now()}`,
      eleveId: livreForm.eleveId,
      eleveNom: eleveNom,
      titreLivre: livreForm.titreLivre,
      matiere: livreForm.matiere,
      codeInventaire: livreForm.codeInventaire,
      enseignantAttributionMatricule: livreForm.enseignantMatricule,
      enseignantAttributionNom: livreForm.enseignantNom,
      dateAttribution: new Date().toISOString().split("T")[0],
      etatLivre: livreForm.etatLivre,
    };
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            classes: etab.classes.map((cl) => {
              if (cl.id === currentClasse.id) {
                return {
                  ...cl,
                  livresAttribues: [newLivre, ...cl.livresAttribues],
                };
              }
              return cl;
            }),
          };
        }
        return etab;
      }),
    );
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: "ATTRIBUTION_MANUEL_SCOLAIRE_ELEVE",
      entite: "MANUEL_SCOLAIRE",
      entiteId: newLivre.id,
      baseLegaleConcernee: "Arrêté n° 0117/MEN/SG - Titre I Art. 1.9",
      donneesApres: JSON.stringify(newLivre),
      statut: "SUCCES",
    });
    setShowAddLivreModal(false);
    setToastMessage(
      `Livre"${newLivre.titreLivre}" attribué avec succès à ${eleveNom} par ${newLivre.enseignantAttributionNom}.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* Action d'ajout de fiche de préparation */
  const handleAddPrep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClasse) return;
    const newPrep: FichePreparationLecon = {
      id: `PREP-${Date.now()}`,
      datePrevue: new Date().toISOString().split("T")[0],
      matiere: prepForm.matiere,
      titreLecon: prepForm.titreLecon,
      objectifsOperationnels: prepForm.objectifs,
      dureeMinutes: prepForm.dureeMinutes,
      materielDidactiqueUtilise: prepForm.materiel,
      deroulementDidactique: prepForm.deroulement,
      evaluationFormative: prepForm.evaluation,
      statut: "PLANIFIEE",
      visaDirecteur: false,
    };
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            classes: etab.classes.map((cl) => {
              if (cl.id === currentClasse.id) {
                return {
                  ...cl,
                  cahierPreparation: {
                    ...cl.cahierPreparation,
                    fichesPedagogiques: [
                      newPrep,
                      ...cl.cahierPreparation.fichesPedagogiques,
                    ],
                  },
                };
              }
              return cl;
            }),
          };
        }
        return etab;
      }),
    );
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: "CREATION_FICHE_PREPARATION_PEDAGOGIQUE",
      entite: "CAHIER_PREPARATION",
      entiteId: newPrep.id,
      baseLegaleConcernee: "Arrêté n° 0117/MEN/SG - Titre I Art. 1.8 & 1.9",
      donneesApres: JSON.stringify(newPrep),
      statut: "SUCCES",
    });
    setShowPrepModal(false);
    setToastMessage(
      `Fiche de préparation"${newPrep.titreLecon}" enregistrée au cahier de préparation.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* Viser une fiche de préparation */
  const handleViserPrep = async (prepId: string) => {
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            classes: etab.classes.map((cl) => {
              if (cl.id === currentClasse.id) {
                return {
                  ...cl,
                  cahierPreparation: {
                    ...cl.cahierPreparation,
                    fichesPedagogiques:
                      cl.cahierPreparation.fichesPedagogiques.map((fp) => {
                        if (fp.id === prepId) {
                          return {
                            ...fp,
                            visaDirecteur: true,
                            statut: "DISPENSEE_CONFORME",
                          };
                        }
                        return fp;
                      }),
                  },
                };
              }
              return cl;
            }),
          };
        }
        return etab;
      }),
    );
    setToastMessage(
      `Visa officiel apposé par la Direction sur la fiche pédagogique.`,
    );
    setTimeout(() => setToastMessage(null), 4000);
  };

  /* 1. Ajouter un Établissement */
  const handleAddEtablissement = async (
    newEtabData: Partial<FicheDetailleeEtablissement>,
  ) => {
    const fullEtab: FicheDetailleeEtablissement = {
      id: `STR-ETAB-${Date.now()}`,
      codeUEI:
        newEtabData.codeUEI || `UEI-NIG-${Date.now().toString().slice(-4)}`,
      nom: newEtabData.nom || "Nouvel Établissement Scolaire",
      typeEtablissement: newEtabData.typeEtablissement || "PRIMAIRE",
      dateCreation: newEtabData.dateCreation || "02 Octobre 2024",
      localisation: newEtabData.localisation || {
        region: "Niamey",
        departement: "Niamey 1",
        commune: "Arrondissement Communal 1",
        village: "Niamey",
        hameau: "Centre",
        quartier: "Centre Scolaire",
        gps: { lat: 13.5126, lng: 2.1126 },
        distanceChefLieuKm: 2,
      },
      referencesLegalesCreation: newEtabData.referencesLegalesCreation || {
        typeActe: "ARRETE_MINISTERIEL",
        numeroActe: "Arrêté n° 0340/MEN/SG/DGE",
        dateSignature: "15 Septembre 2024",
        datePublicationJournalOfficiel: "1er Octobre 2024",
        numeroJournalOfficiel: "JO-NIG-N° 19/2024",
        visaDirectionLegislation: "VISA-LÉG-MEN-2024/110",
        autoriteSignataire: "Ministre de l'Éducation Nationale",
        hashSha256Acte:
          "a718b52f6c0d89283e1c0d4812f86237199c08920188ef7c86720e3f8928ef01",
        scanDocumentUrl: "SCAN-ARRETE-HOMOLOGUE-SIGEA.pdf",
      },
      fondateur: newEtabData.fondateur || {
        nom: "État du Niger",
        qualite: "ETAT_DU_NIGER",
        anneeFondation: 2024,
        historiqueCreation:
          "Création républicaine pour la scolarisation universelle.",
      },
      sourcesFinancement: newEtabData.sourcesFinancement || [
        {
          source: "ETATIQUE",
          pourcentage: 80,
          organismeResponsable:
            "Ministère de l'Éducation Nationale (Budget National)",
        },
        {
          source: "COMMUNAUTAIRE_CGDES",
          pourcentage: 20,
          organismeResponsable: "Comité de Gestion COGES",
        },
      ],
      effectifsConsolides: {
        enseignants: {
          total: 6,
          hommes: 4,
          femmes: 2,
          titulairesEtat: 4,
          contractuels: 2,
          communautaires: 0,
          ratioElevesParMaitre: 32,
        },
        eleves: {
          total: 192,
          garcons: 100,
          filles: 92,
          boursiers: 15,
          deplacesRefugiesEDI: 8,
          elevesBesoinsSpecifiques: 2,
          orphelinsPrisEnCharge: 6,
        },
        administration: {
          totalStaff: 4,
          direction: 1,
          surveillanceEtCenseurs: 1,
          appuiEtGardiennage: 1,
          cantineEtCuisiniers: 1,
        },
      },
      repartitionClasses: {
        classesPrimaire: newEtabData.typeEtablissement === "PRIMAIRE" ? 6 : 0,
        classesCollegeSecondaire:
          newEtabData.typeEtablissement === "COLLEGE" ? 6 : 0,
        classesLyceeGeneral: newEtabData.typeEtablissement === "LYCEE" ? 6 : 0,
        classesTechniqueFPT:
          newEtabData.typeEtablissement === "TECHNIQUE_FPT" ? 6 : 0,
        totalClasses: 6,
      },
      administrationStaff: [
        {
          matricule: `ADM-DIR-${Date.now().toString().slice(-4)}`,
          nom: "SOUMANA",
          prenom: "Amadou",
          fonctionOfficielle: "Directeur d'Établissement",
          datePriseService: "02 Octobre 2024",
          diplomeVerifie: "Diplôme Supérieur d'Enseignement",
          arreteNomination: "Arrêté n° 0889/MEN/DGE",
          dossierCompletVerifie: true,
          telephoneProfessionnel: "+227 90 12 34 56",
          emailOfficiel: "direction.etab@men.ne",
        },
      ],
      coges: {
        idCoges: `CGD-${Date.now().toString().slice(-4)}`,
        statutHomologation: "HOMOLOGUE_OFFICIEL",
        arreteHomologationNumero: "Arrêté Préfectoral n° 045/DDEN",
        bureauExecutif: {
          presidentNom: "Elhadj Moussa Dan Kori",
          presidentQualite: "REPRESENTANT_PARENTS_APE",
          tresorierNom: "Hadiza Salifou",
          secretaireNom: "Boureima Ousmane",
          representantMeresEducatricesAME: "Aïchatou Garba",
          representantEnseignants: "Ali Bello",
        },
        dateDerniereElectionAG: "10 Octobre 2024",
        compteBancaireTresor: "TRESOR-NIG-998877665544",
        soldeAnnuelFCFA: 1250000,
        budgetAnnuelEntretienFCFA: 800000,
        projetsCommunautairesEnCours: [
          "Point d'eau potable solaire",
          "Clôture de sécurité du domaine scolaire",
        ],
        pvAssembleeGeneraleArchivé: true,
      },
      servicesSecurite: {
        unitePrincipale: "Brigade Territoriale de Gendarmerie de Proximité",
        commandantUnite: "Lieutenant Ousseini Seydou",
        telephoneUrgence247: "+227 92 00 17 17",
        frequenceRondes: "2 passages quotidiens programmés (matin et sortie)",
        postePoliceOuGardeNationale: "Poste Avancé de Police",
        distancePosteSecuriteKm: 1.8,
        chefVillageOuQuartier: {
          nom: "Malam Issoufou Garba",
          titreTraditionnel: "Chef de Quartier Référent",
          telephone: "+227 96 44 22 11",
        },
        protocoleAlerteInondationOuCrise:
          "Ligne directe commandant de brigade et cellule de veille préfectorale.",
      },
      santeScolaire: {
        centreSanteNom: "Centre de Santé Intégré (CSI) Communal",
        typeStructureSante: "CSI_TYPE_2",
        distanceKm: 1.2,
        medecinOuMajorReferent: "Dr. Mariama Harouna (Médecin Chef)",
        telephoneUrgenceAmbulance: "+227 90 22 11 00",
        troussesPremiersSecoursDisponibles: 4,
        visiteMedicaleAnnuelleRealisee: true,
      },
      classes: [
        {
          id: `CL-${Date.now()}-1`,
          codeClasse: "CL-01",
          nom: "Classe Découverte A",
          niveau: "CM2",
          cycle: "PRIMAIRE",
          sallePhysique: {
            numeroSalle: "Salle 1",
            nomBatiment: "Bâtiment Principal A",
            typeStructure: "DUR_BETON_NORMALISE",
            capaciteTablesBancs: 45,
            eclairageSolaire: true,
          },
          effectifEleves: 32,
          eleves: [],
          enseignants: [],
          equipements: [
            {
              id: `EQ-${Date.now()}-1`,
              designation: "Table-bancs biplaces métalliques",
              quantiteRequise: 25,
              quantiteDisponible: 25,
              unite: "Unités",
              etat: "EXCELLENT",
              critiquePourCours: true,
              dateDernierInventaire: "02 Octobre 2024",
            },
          ],
          trousseMedicaleClasse: {
            estComplete: true,
            dateDernierControle: "10 Octobre 2024",
            medicamentsEssentiels: [
              "Pansements antiseptiques",
              "Bétadine",
              "Paracétamol",
              "Compresses",
            ],
            responsableTrousse: "Directeur",
          },
          inspections: {
            historique: [],
            prochaineVisiteProgrammee: {
              date: "15 Novembre 2025",
              inspecteurNom: "Inspecteur ICEP",
              ordreDuJour: "Visite d'ouverture et de conformité réglementaire",
              statut: "CONFIRMEE",
            },
          },
          cahierPreparation: {
            progressionNationalePct: 15,
            semaineEnCours: "Semaine 3",
            fichesPedagogiques: [],
            derniereVerificationDirecteur: "Hier",
          },
          livresAttribues: [],
        },
      ],
    };
    setEtablissements((prev) => [fullEtab, ...prev]);
    setSelectedEtabId(fullEtab.id);
    setSelectedClasseId(fullEtab.classes[0].id);
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: "CREATION_NOUVEL_ETABLISSEMENT_SCOLAIRE",
      entite: "ETABLISSEMENT",
      entiteId: fullEtab.codeUEI,
      baseLegaleConcernee: "Loi 98-12 & Arrêté 0117/MEN/SG",
      donneesApres: JSON.stringify({
        nom: fullEtab.nom,
        uei: fullEtab.codeUEI,
      }),
      statut: "SUCCES",
    });
    setToastMessage(
      `Établissement"${fullEtab.nom}" (${fullEtab.codeUEI}) créé et homologué avec succès.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* 2. Modifier un Établissement */
  const handleEditEtablissement = async (
    updatedData: Partial<FicheDetailleeEtablissement>,
  ) => {
    setEtablissements((prev) =>
      prev.map((e) => {
        if (e.id === currentEtab.id) {
          return {
            ...e,
            ...updatedData,
            localisation: {
              ...e.localisation,
              ...(updatedData.localisation || {}),
            },
            referencesLegalesCreation: {
              ...e.referencesLegalesCreation,
              ...(updatedData.referencesLegalesCreation || {}),
            },
            fondateur: { ...e.fondateur, ...(updatedData.fondateur || {}) },
            sourcesFinancement:
              updatedData.sourcesFinancement || e.sourcesFinancement,
          };
        }
        return e;
      }),
    );
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: "MODIFICATION_FICHE_ETABLISSEMENT",
      entite: "ETABLISSEMENT",
      entiteId: currentEtab.codeUEI,
      baseLegaleConcernee: "Arrêté 0117/MEN/SG",
      donneesApres: JSON.stringify(updatedData),
      statut: "SUCCES",
    });
    setToastMessage(
      `Fiche de l'établissement"${currentEtab.nom}" mise à jour avec succès.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* 3. Ajouter une Classe */
  const handleAddClasse = async (classeData: Partial<DossierCompletClasse>) => {
    const newClasse: DossierCompletClasse = {
      id: `CL-${Date.now()}`,
      codeClasse:
        classeData.codeClasse || `CL-${Date.now().toString().slice(-4)}`,
      nom: classeData.nom || "Nouvelle Classe",
      niveau: classeData.niveau || "CM2",
      cycle: classeData.cycle || "PRIMAIRE",
      sallePhysique: classeData.sallePhysique || {
        numeroSalle: "Salle 101",
        nomBatiment: "Bâtiment B",
        typeStructure: "DUR_BETON_NORMALISE",
        capaciteTablesBancs: 45,
        eclairageSolaire: true,
      },
      effectifEleves: 0,
      eleves: [],
      enseignants: [],
      equipements: [
        {
          id: `EQ-CL-${Date.now()}`,
          designation: "Table-bancs biplaces",
          quantiteRequise: 25,
          quantiteDisponible: 20,
          unite: "Unités",
          etat: "BON",
          critiquePourCours: true,
          dateDernierInventaire: new Date().toISOString().split("T")[0],
        },
      ],
      trousseMedicaleClasse: {
        estComplete: true,
        dateDernierControle: new Date().toISOString().split("T")[0],
        medicamentsEssentiels: ["Pansements", "Alcool", "Paracétamol"],
        responsableTrousse: "Enseignant Titulaire",
      },
      inspections: {
        historique: [],
        prochaineVisiteProgrammee: {
          date: "20 Décembre 2025",
          inspecteurNom: "Inspecteur ICEP",
          ordreDuJour: "Visite d'encadrement",
          statut: "CONFIRMEE",
        },
      },
      cahierPreparation: {
        progressionNationalePct: 10,
        semaineEnCours: "Semaine 2",
        fichesPedagogiques: [],
        derniereVerificationDirecteur: "En attente",
      },
      livresAttribues: [],
    };
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            classes: [...etab.classes, newClasse],
            repartitionClasses: {
              ...etab.repartitionClasses,
              totalClasses: etab.repartitionClasses.totalClasses + 1,
            },
          };
        }
        return etab;
      }),
    );
    setSelectedClasseId(newClasse.id);
    setToastMessage(
      `Nouvelle classe"${newClasse.nom}" créée avec dossier complet.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* 4. Inscrire un Élève */
  const handleAddEleve = async (newEleve: DossierEleveClasse) => {
    if (!currentClasse) return;
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            effectifsConsolides: {
              ...etab.effectifsConsolides,
              eleves: {
                ...etab.effectifsConsolides.eleves,
                total: etab.effectifsConsolides.eleves.total + 1,
                garcons:
                  etab.effectifsConsolides.eleves.garcons +
                  (newEleve.genre === "M" ? 1 : 0),
                filles:
                  etab.effectifsConsolides.eleves.filles +
                  (newEleve.genre === "F" ? 1 : 0),
                boursiers:
                  etab.effectifsConsolides.eleves.boursiers +
                  (newEleve.dossierReglementaire.statutInscription ===
                  "BOURSIER_ETAT"
                    ? 1
                    : 0),
                deplacesRefugiesEDI:
                  etab.effectifsConsolides.eleves.deplacesRefugiesEDI +
                  (newEleve.dossierReglementaire.statutInscription ===
                  "DEPLACE_INTERNE_EDI"
                    ? 1
                    : 0),
                orphelinsPrisEnCharge:
                  etab.effectifsConsolides.eleves.orphelinsPrisEnCharge +
                  (newEleve.dossierReglementaire.exemptionFrais ? 1 : 0),
              },
            },
            classes: etab.classes.map((cl) => {
              if (cl.id === currentClasse.id) {
                return {
                  ...cl,
                  effectifEleves: cl.effectifEleves + 1,
                  eleves: [newEleve, ...cl.eleves],
                };
              }
              return cl;
            }),
          };
        }
        return etab;
      }),
    );
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: "INSCRIPTION_ELEVE_DOSSIER_REGLEMENTAIRE",
      entite: "ELEVE",
      entiteId: newEleve.ine,
      baseLegaleConcernee: "Loi 98-12 & Arrêté 0117/MEN/SG",
      donneesApres: JSON.stringify({
        nom: newEleve.nom,
        prenom: newEleve.prenom,
        ine: newEleve.ine,
      }),
      statut: "SUCCES",
    });
    setToastMessage(
      `Élève ${newEleve.prenom} ${newEleve.nom} (INE: ${newEleve.ine}) inscrit avec succès.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* 5. Affecter un Enseignant */
  const handleAddEnseignant = async (newEns: EnseignantClasseDossier) => {
    if (!currentClasse) return;
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            effectifsConsolides: {
              ...etab.effectifsConsolides,
              enseignants: {
                ...etab.effectifsConsolides.enseignants,
                total: etab.effectifsConsolides.enseignants.total + 1,
                titulairesEtat:
                  etab.effectifsConsolides.enseignants.titulairesEtat +
                  (newEns.corps.includes("TITULAIRE") ? 1 : 0),
                contractuels:
                  etab.effectifsConsolides.enseignants.contractuels +
                  (newEns.corps.includes("CONTRACTUEL") ? 1 : 0),
              },
            },
            classes: etab.classes.map((cl) => {
              if (cl.id === currentClasse.id) {
                return { ...cl, enseignants: [newEns, ...cl.enseignants] };
              }
              return cl;
            }),
          };
        }
        return etab;
      }),
    );
    setToastMessage(
      `Enseignant ${newEns.prenom} ${newEns.nom} affecté à la classe ${currentClasse.nom}.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* 6. Ajouter un Équipement */
  const handleAddEquipement = async (newEq: EquipementClasse) => {
    if (!currentClasse) return;
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            classes: etab.classes.map((cl) => {
              if (cl.id === currentClasse.id) {
                return { ...cl, equipements: [newEq, ...cl.equipements] };
              }
              return cl;
            }),
          };
        }
        return etab;
      }),
    );
    setToastMessage(`Équipement"${newEq.designation}" ajouté à l'inventaire.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  /* 7. Enregistrer une Inspection */
  const handleAddInspection = async (newInsp: InspectionVisite) => {
    if (!currentClasse) return;
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            classes: etab.classes.map((cl) => {
              if (cl.id === currentClasse.id) {
                return {
                  ...cl,
                  inspections: {
                    ...cl.inspections,
                    historique: [newInsp, ...cl.inspections.historique],
                  },
                };
              }
              return cl;
            }),
          };
        }
        return etab;
      }),
    );
    setToastMessage(
      `Rapport de visite d'inspection enregistré (Note: ${newInsp.notePedagogiqueSur20}/20).`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* 8. Inscrire un Membre du Staff */
  const handleAddStaff = async (
    newStaff: FicheDetailleeEtablissement["administrationStaff"][0],
  ) => {
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            administrationStaff: [newStaff, ...etab.administrationStaff],
            effectifsConsolides: {
              ...etab.effectifsConsolides,
              administration: {
                ...etab.effectifsConsolides.administration,
                totalStaff:
                  etab.effectifsConsolides.administration.totalStaff + 1,
              },
            },
          };
        }
        return etab;
      }),
    );
    setToastMessage(
      `Membre du staff ${newStaff.prenom} ${newStaff.nom} (${newStaff.fonctionOfficielle}) enregistré.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  /* 9. Mettre à Jour le COGES */
  const handleEditCoges = async (
    cogesData: Partial<FicheDetailleeEtablissement["coges"]>,
  ) => {
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            coges: {
              ...etab.coges,
              ...cogesData,
              bureauExecutif: {
                ...etab.coges.bureauExecutif,
                ...(cogesData.bureauExecutif || {}),
              },
            },
          };
        }
        return etab;
      }),
    );
    setToastMessage(
      `Informations du Bureau COGES et finances Trésor mises à jour.`,
    );
    setTimeout(() => setToastMessage(null), 4000);
  };

  /* 10. Mettre à Jour Sécurité & Santé */
  const handleEditSecuriteSante = async (data: {
    securite: FicheDetailleeEtablissement["servicesSecurite"];
    sante: FicheDetailleeEtablissement["santeScolaire"];
  }) => {
    setEtablissements((prev) =>
      prev.map((etab) => {
        if (etab.id === currentEtab.id) {
          return {
            ...etab,
            servicesSecurite: data.securite,
            santeScolaire: data.sante,
          };
        }
        return etab;
      }),
    );
    setToastMessage(
      `Dispositif de sécurité territoriale et santé scolaire mis à jour.`,
    );
    setTimeout(() => setToastMessage(null), 4000);
  };

  /* 11. Proposer une Innovation */
  const handleAddInnovation = async (inno: {
    titre: string;
    categorie: string;
    description: string;
    porteur: string;
  }) => {
    setToastMessage(
      `Innovation"${inno.titre}" soumise et enregistrée au répertoire républicain.`,
    );
    setTimeout(() => setToastMessage(null), 5000);
  };
  return (
    <div className="space-y-6">
      {" "}
      {/* Toast de confirmation */}{" "}
      {toastMessage && (
        <div className="p-4 rounded-xl ${currentTheme.colors.badgeBg} ${currentTheme.colors.textPrimary} border ${currentTheme.colors.border} flex items-center justify-between shadow-md animate-fade-in">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />{" "}
            <p className="text-sm font-medium">{toastMessage}</p>{" "}
          </div>{" "}
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-lg hover:bg-emerald-800 transition-colors"
          >
            {" "}
            <X className="w-4 h-4 text-emerald-300" />{" "}
          </button>{" "}
        </div>
      )}{" "}
      {/* En-tête Républicain du Module */}{" "}
      <div
        className="rounded-2xl border bg-white p-6 shadow-xs relative overflow-hidden"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        {" "}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div className="space-y-1">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border"
                style={{
                  backgroundColor: currentTheme.colors.accentLight,
                  color: currentTheme.colors.accentPrimary,
                  borderColor: currentTheme.colors.accentPrimary + "40",
                }}
              >
                {" "}
                Fiches Complètes & Dossiers Républicains (Loi 98-12 & Arrêté
                0117){" "}
              </span>{" "}
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                {" "}
                Master Data National UEI{" "}
              </span>{" "}
            </div>{" "}
            <h1 className={`text-2xl font-black tracking-tight ${currentTheme.colors.textPrimary}`}>
              {" "}
              Module Établissements & Fiches Réglementaires{" "}
            </h1>{" "}
            <p className={`text-sm max-w-3xl ${currentTheme.colors.textSecondary}`}>
              {" "}
              Répertoire national officiel de chaque établissement scolaire avec
              ses références juridiques de création, fondateurs, financements,
              effectifs complets, dossiers réglementaires des classes,
              professeurs, élèves, équipements, santé scolaire, sécurité
              territoriale et comités COGES.{" "}
            </p>{" "}
          </div>{" "}
          <div className="flex flex-wrap items-center gap-2">
            {" "}
            <button
              onClick={() => setActiveModal("ADD_ETABLISSEMENT")}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              {" "}
              <PlusCircle className="w-4 h-4" /> + Nouvel Établissement{" "}
            </button>{" "}
            <button
              onClick={handleExportPdf}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
              style={{
                backgroundColor:
                  currentTheme.colors.accentSecondary || "#0284C7",
              }}
              title="Exporter le dossier d'archivage officiel de l'établissement actif"
            >
              {" "}
              <FileDown className="w-4 h-4" /> Fiche Établissement{" "}
            </button>{" "}
            <button
              onClick={handleExportRegistreNationalPdf}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
              style={{
                backgroundColor: "#0D8738",
              }}
              title="Exporter le répertoire national complet au format PDF scellé conforme aux normes MEN"
            >
              {" "}
              <FileCheck2 className="w-4 h-4" /> Registre National MEN (PDF){" "}
              <span className="inline-flex items-center h-2.5 w-3.5 rounded-xs overflow-hidden border border-white/40 ml-0.5">
                <span className="w-1/3 h-full bg-[#E05A10]" />
                <span className="w-1/3 h-full bg-white" />
                <span className="w-1/3 h-full bg-[#0D8738]" />
              </span>
            </button>{" "}
            <button
              onClick={() => window.print()}
              className={`px-3.5 py-2 rounded-xl border ${currentTheme.colors.border} ${currentTheme.colors.textPrimary} text-xs font-bold flex items-center gap-2 transition-all hover:${currentTheme.colors.bgCardAlt} cursor-pointer`}
            >
              {" "}
              <Printer className="w-4 h-4 text-amber-600" /> Imprimer{" "}
            </button>{" "}
          </div>{" "}
        </div>{" "}
        {/* Barre de Recherche et Filtres d'Établissements */}{" "}
        <div className={`mt-6 pt-5 border-t ${currentTheme.colors.border} grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3`}>
          {" "}
          <div className="relative">
            {" "}
            <Search className={`w-4 h-4 absolute left-3 top-3 ${currentTheme.colors.textMuted}`} />{" "}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher nom, UEI, commune, village..."
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
            />{" "}
          </div>{" "}
          <div>
            {" "}
            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              disabled={perimetreRegional.estStrictementLimite}
              className={`w-full px-3 py-2 text-xs rounded-xl border ${currentTheme.colors.border} ${
                perimetreRegional.estStrictementLimite ? 'bg-amber-50 text-amber-900 font-bold cursor-not-allowed border-amber-300' : 'bg-white ' + currentTheme.colors.textPrimary
              } focus:outline-none focus:ring-2 focus:ring-emerald-500`}
            >
              {perimetreRegional.estStrictementLimite && perimetreRegional.regionImposee ? (
                <option value={perimetreRegional.regionImposee}>
                  🔒 Région assignée : {perimetreRegional.regionImposee} (Décret 2021-349)
                </option>
              ) : (
                <>
                  <option value="TOUTES">
                    Toutes les Régions (8 Régions - Vue Nationale)
                  </option>
                  <option value="Niamey">Niamey</option>
                  <option value="Maradi">Maradi</option>
                  <option value="Zinder">Zinder</option>
                  <option value="Tahoua">Tahoua</option>
                  <option value="Tillabéri">Tillabéri</option>
                  <option value="Dosso">Dosso</option>
                  <option value="Diffa">Diffa</option>
                  <option value="Agadez">Agadez</option>
                </>
              )}
            </select>{" "}
          </div>{" "}
          <div>
            {" "}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
            >
              {" "}
              <option value="TOUS">Tous les Types d'Établissements</option>{" "}
              <option value="PRIMAIRE">Écoles Primaires</option>{" "}
              <option value="COLLEGE">
                Collèges d'Enseignement Général (CEG)
              </option>{" "}
              <option value="LYCEE">Lycées d'Enseignement Général</option>{" "}
              <option value="TECHNIQUE_FPT">
                Enseignement Technique & Pro (FPT)
              </option>{" "}
              <option value="COMPLEXE_FRANCO_ARABE">Franco-Arabe</option>{" "}
            </select>{" "}
          </div>{" "}
          <div>
            {" "}
            <select
              value={filterSourceFinancement}
              onChange={(e) => setFilterSourceFinancement(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
            >
              {" "}
              <option value="TOUTES">Toutes Sources de Financement</option>{" "}
              <option value="ETATIQUE">
                Financement Étatique (Budget National)
              </option>{" "}
              <option value="PRIVE">Financement Privé / Promoteur</option>{" "}
              <option value="ORPHELINAT">Orphelinat / Caritatif</option>{" "}
              <option value="COMMUNAUTAIRE_CGDES">Communautaire COGES</option>{" "}
              <option value="PARTENAIRE_PTF">
                Partenaires PTF / Bailleurs
              </option>{" "}
            </select>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* Sélecteur d'Établissement (Carrousel / Cartes rapides) */}{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredEtablissements.length === 0 && (
          <div 
            className={`col-span-full p-8 text-center rounded-xl border bg-white ${currentTheme.colors.textSecondary} space-y-3 shadow-xs`}
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <Building2 className={`w-8 h-8 ${currentTheme.colors.textMuted} mx-auto`} />
            <p className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>Aucun établissement ne correspond aux filtres actuels.</p>
            <p className={`text-xs ${currentTheme.colors.textMuted}`}>Essayez de modifier votre recherche par nom, UEI ou commune, ou réinitialisez les filtres.</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setFilterRegion("TOUTES");
                setFilterType("TOUS");
                setFilterSourceFinancement("TOUTES");
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all cursor-pointer inline-flex items-center gap-2"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              Réinitialiser tous les filtres
            </button>
          </div>
        )}{" "}
        {filteredEtablissements.map((etab) => {
          const isSelected = etab.id === selectedEtabId;
          return (
            <div
              key={etab.id}
              onClick={() => setSelectedEtabId(etab.id)}
              className="p-4 rounded-xl border cursor-pointer transition-all bg-white shadow-xs"
              style={{
                borderColor: isSelected
                  ? currentTheme.colors.accentPrimary
                  : currentTheme.colors.borderColorHex,
                backgroundColor: isSelected
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "40"
                  : undefined,
                boxShadow: isSelected
                  ? `0 0 0 2px ${currentTheme.colors.accentPrimary}`
                  : undefined,
              }}
            >
              {" "}
              <div className="flex items-start justify-between">
                {" "}
                <div>
                  {" "}
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${currentTheme.colors.bgCardAlt} ${currentTheme.colors.textSecondary} font-bold`}>
                    {" "}
                    {etab.codeUEI}{" "}
                  </span>{" "}
                  <h3 className={`font-bold text-sm mt-1.5 ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    {etab.nom}{" "}
                  </h3>{" "}
                  <p className={`text-xs ${currentTheme.colors.textMuted} flex items-center gap-1 mt-0.5`}>
                    {" "}
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />{" "}
                    {etab.localisation.commune}, {etab.localisation.region}{" "}
                  </p>{" "}
                </div>{" "}
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-bold border"
                  style={{
                    backgroundColor: currentTheme.colors.accentLight,
                    color: currentTheme.colors.accentPrimary,
                    borderColor: currentTheme.colors.accentPrimary + "30",
                  }}
                >
                  {" "}
                  {etab.typeEtablissement}{" "}
                </span>{" "}
              </div>{" "}
              <div
                className="mt-3 pt-3 border-t grid grid-cols-3 gap-2 text-center text-xs"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div>
                  {" "}
                  <span className={`block font-black ${currentTheme.colors.textSecondary}`}>
                    {etab.effectifsConsolides.eleves.total}
                  </span>{" "}
                  <span className={`text-[10px] ${currentTheme.colors.textMuted}`}>
                    Élèves
                  </span>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <span className={`block font-black ${currentTheme.colors.textSecondary}`}>
                    {etab.effectifsConsolides.enseignants.total}
                  </span>{" "}
                  <span className={`text-[10px] ${currentTheme.colors.textMuted}`}>
                    Enseignants
                  </span>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <span className={`block font-black ${currentTheme.colors.textSecondary}`}>
                    {etab.repartitionClasses.totalClasses}
                  </span>{" "}
                  <span className={`text-[10px] ${currentTheme.colors.textMuted}`}>
                    Classes
                  </span>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          );
        })}{" "}
      </div>{" "}
      {/* Navigation par Onglets à l'intérieur de l'Établissement sélectionné */}{" "}
      <div
        className="rounded-2xl border bg-white overflow-hidden shadow-xs"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        {" "}
        <div
          className="border-b px-4 pt-3 flex flex-wrap items-center gap-2 "
          style={{ borderColor: currentTheme.colors.borderColorHex }}
        >
          {" "}
          <button
            onClick={() => setActiveTab("FICHE_GENERALE")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "FICHE_GENERALE"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "FICHE_GENERALE"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "FICHE_GENERALE"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <Building2 className="w-4 h-4" /> 1. Fiche Administrative &
            Légalité{" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("CLASSES")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "CLASSES"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "CLASSES"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "CLASSES"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <GraduationCap className="w-4 h-4" /> 2. Dossiers Complets des
            Classes ({currentEtab.classes.length}){" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("SANTE_SCOLAIRE")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "SANTE_SCOLAIRE"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "SANTE_SCOLAIRE"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "SANTE_SCOLAIRE"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <Heart className="w-4 h-4 text-rose-500" /> 3. Santé Scolaire,
            Vaccins & Pharmacie{" "}
            <span
              className="px-1.5 py-0.2 rounded font-mono text-[9px] font-bold"
              style={{
                backgroundColor: currentTheme.colors.accentLight,
                color: currentTheme.colors.accentPrimary,
              }}
            >
              {" "}
              PEV{" "}
            </span>{" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("INVENTAIRE_MOBILIER")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "INVENTAIRE_MOBILIER"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "INVENTAIRE_MOBILIER"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "INVENTAIRE_MOBILIER"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <Package className="w-4 h-4 text-amber-600" /> 4. Inventaire
            Mobilier & Stocks{" "}
            <span
              className="px-1.5 py-0.2 rounded font-mono text-[9px] font-bold"
              style={{
                backgroundColor: currentTheme.colors.accentLight,
                color: currentTheme.colors.accentPrimary,
              }}
            >
              {" "}
              Alertes{" "}
            </span>{" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("BIBLIOTHEQUE_MANUELS")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "BIBLIOTHEQUE_MANUELS"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "BIBLIOTHEQUE_MANUELS"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "BIBLIOTHEQUE_MANUELS"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            <BookOpen className="w-4 h-4 text-emerald-600" /> 5. Bibliothèque & Manuels Scolaires
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
              Prêts
            </span>
          </button>
          <button
            onClick={() => setActiveTab("BIBLIOTHEQUE_NUMERIQUE")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "BIBLIOTHEQUE_NUMERIQUE"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "BIBLIOTHEQUE_NUMERIQUE"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "BIBLIOTHEQUE_NUMERIQUE"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            <Tablet className="w-4 h-4 text-blue-600" /> 6. Bibliothèque Numérique & Tablettes
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 text-blue-800 font-bold border border-blue-200">
              Ressources & Tablettes
            </span>
          </button>
          <button
            onClick={() => setActiveTab("GESTION_FINANCIERE")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "GESTION_FINANCIERE"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "GESTION_FINANCIERE"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "GESTION_FINANCIERE"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            <DollarSign className="w-4 h-4 text-amber-600" /> 7. Gestion Financière & Salaires
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold border border-amber-200">
              LOLF Prog 021
            </span>
          </button>
          <button
            onClick={() => setActiveTab("LIVRES_PREP")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "LIVRES_PREP"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "LIVRES_PREP"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "LIVRES_PREP"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            <FileText className="w-4 h-4" /> 6. Cahiers de Préparation Pédagogique
          </button>{" "}
          <button
            onClick={() => setActiveTab("ADMIN_STAFF")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "ADMIN_STAFF"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "ADMIN_STAFF"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "ADMIN_STAFF"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <Users className="w-4 h-4" /> 6. Administration & Personnel Staff (
            {currentEtab.administrationStaff.length}){" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("COGES")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "COGES"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "COGES"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "COGES"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <Shield className="w-4 h-4" /> 7. Le COGES & Projets
            Communautaires{" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("SECURITE_SANTE")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "SECURITE_SANTE"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "SECURITE_SANTE"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "SECURITE_SANTE"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <PhoneCall className="w-4 h-4" /> 8. Sécurité & Urgences{" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("INNOVATIONS")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "INNOVATIONS"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "INNOVATIONS"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "INNOVATIONS"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <Sparkles className="w-4 h-4 text-amber-500" /> 9. Innovations
            Numériques{" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("ANALYTICS")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "ANALYTICS"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "ANALYTICS"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "ANALYTICS"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            {" "}
            <BarChart3 className="w-4 h-4" /> 10. Tableau de Bord Analytique{" "}
            <span
              className="px-1.5 py-0.2 rounded font-mono text-[9px] font-bold"
              style={{
                backgroundColor: currentTheme.colors.accentLight,
                color: currentTheme.colors.accentPrimary,
              }}
            >
              {" "}
              Recharts{" "}
            </span>{" "}
          </button>{" "}
          <button
            onClick={() => setActiveTab("PREDICTIF_IA")}
            className="px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap"
            style={{
              borderColor:
                activeTab === "PREDICTIF_IA"
                  ? currentTheme.colors.accentPrimary
                  : "transparent",
              color:
                activeTab === "PREDICTIF_IA"
                  ? currentTheme.colors.accentPrimary
                  : undefined,
              backgroundColor:
                activeTab === "PREDICTIF_IA"
                  ? (currentTheme.colors.accentLight || "#FDF6EE") + "60"
                  : "transparent",
            }}
          >
            <BrainCircuit className="w-4 h-4 text-indigo-600" /> 11. Prédictions IA (5 Ans)
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-100 text-indigo-800 font-bold border border-indigo-200">
              Salles & Recrutement
            </span>
          </button>
        </div>{" "}
        {/* CONTENU ONGLET 1: FICHE ADMINISTRATIVE & LÉGALITÉ */}{" "}
        {activeTab === "FICHE_GENERALE" && (
          <div className="p-6 space-y-6">
            {" "}
            {/* Bannière d'identification */}{" "}
            <div className="p-5 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${currentTheme.colors.bgCardAlt} ${currentTheme.colors.border}">
              {" "}
              <div className="space-y-1">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded font-bold border ${currentTheme.colors.badgeBg} ${currentTheme.colors.badgeText} ${currentTheme.colors.border}">
                    {" "}
                    {currentEtab.codeUEI}{" "}
                  </span>{" "}
                  <span className={`text-xs ${currentTheme.colors.textMuted} font-semibold`}>
                    {" "}
                    Créé le {currentEtab.dateCreation}{" "}
                  </span>{" "}
                </div>{" "}
                <h2 className={`text-xl font-black ${currentTheme.colors.textPrimary}`}>
                  {" "}
                  {currentEtab.nom}{" "}
                </h2>{" "}
                <p className={`text-xs ${currentTheme.colors.textMuted}`}>
                  {" "}
                  {currentEtab.localisation.quartier ||
                    currentEtab.localisation.hameau}{" "}
                  - {currentEtab.localisation.village}, Commune de{" "}
                  {currentEtab.localisation.commune}, Région de{" "}
                  {currentEtab.localisation.region}{" "}
                </p>{" "}
              </div>{" "}
              <div className="flex flex-wrap items-center gap-3">
                {" "}
                <button
                  onClick={() => setActiveModal("EDIT_ETABLISSEMENT")}
                  className="px-3.5 py-1.5 rounded-lg text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  {" "}
                  <FileText className="w-3.5 h-3.5" /> Modifier la Fiche{" "}
                </button>{" "}
                <button
                  onClick={handleExportPdf}
                  className="px-3.5 py-1.5 rounded-lg text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  style={{
                    backgroundColor:
                      currentTheme.colors.accentSecondary || "#0284C7",
                  }}
                >
                  {" "}
                  <FileDown className="w-3.5 h-3.5" /> Exporter PDF{" "}
                </button>{" "}
                <div className="text-right">
                  {" "}
                  <span className={`text-xs font-semibold ${currentTheme.colors.textMuted} block`}>
                    Coordonnées GPS
                  </span>{" "}
                  <span className="text-xs font-mono font-bold text-emerald-600">
                    {" "}
                    {currentEtab.localisation.gps.lat.toFixed(4)}° N,{" "}
                    {currentEtab.localisation.gps.lng.toFixed(4)}° E{" "}
                  </span>{" "}
                  <span className={`text-[10px] ${currentTheme.colors.textMuted} block`}>
                    {" "}
                    Dist. chef-lieu:{" "}
                    {currentEtab.localisation.distanceChefLieuKm} km{" "}
                  </span>{" "}
                </div>{" "}
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">
                  {" "}
                  <Compass className="w-6 h-6" />{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            {/* Grille 2 Colonnes: Documents Légaux & Fondateur / Financement */}{" "}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {" "}
              {/* Carte Documents & Références Légales de Création */}{" "}
              <div
                className="p-5 rounded-xl border space-y-4"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div
                  className="flex items-center justify-between border-b pb-3"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <FileCheck2
                      className="w-5 h-5"
                      style={{ color: currentTheme.colors.accentPrimary }}
                    />{" "}
                    <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                      {" "}
                      Références Légales & Acte Juridique de Création{" "}
                    </h3>{" "}
                  </div>{" "}
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold"
                    style={{
                      backgroundColor: currentTheme.colors.accentLight,
                      color: currentTheme.colors.accentPrimary,
                    }}
                  >
                    {" "}
                    Homologué Journal Officiel{" "}
                  </span>{" "}
                </div>{" "}
                <div className="space-y-3 text-xs">
                  {" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block`}>
                      Type d'Acte & Intitulé
                    </span>{" "}
                    <span className={`font-bold ${currentTheme.colors.textPrimary}`}>
                      {" "}
                      {currentEtab.referencesLegalesCreation.numeroActe}{" "}
                    </span>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-2">
                    {" "}
                    <div>
                      {" "}
                      <span className={`${currentTheme.colors.textMuted} block`}>
                        Date de Signature
                      </span>{" "}
                      <span className={`font-semibold ${currentTheme.colors.textSecondary}`}>
                        {" "}
                        {
                          currentEtab.referencesLegalesCreation.dateSignature
                        }{" "}
                      </span>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <span className={`${currentTheme.colors.textMuted} block`}>
                        Publication Journal Officiel
                      </span>{" "}
                      <span className={`font-semibold ${currentTheme.colors.textSecondary}`}>
                        {" "}
                        {
                          currentEtab.referencesLegalesCreation
                            .numeroJournalOfficiel
                        }{" "}
                        (
                        {
                          currentEtab.referencesLegalesCreation
                            .datePublicationJournalOfficiel
                        }
                        ){" "}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block`}>
                      Autorité Signataire
                    </span>{" "}
                    <span className={`font-medium ${currentTheme.colors.textSecondary}`}>
                      {" "}
                      {
                        currentEtab.referencesLegalesCreation.autoriteSignataire
                      }{" "}
                    </span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block`}>
                      Visa de Contrôle de Légalité
                    </span>{" "}
                    <span
                      className="font-mono text-[11px] font-bold px-2 py-0.5 rounded border inline-block"
                      style={{
                        backgroundColor: currentTheme.colors.accentLight,
                        color: currentTheme.colors.accentPrimary,
                        borderColor: currentTheme.colors.accentPrimary + "40",
                      }}
                    >
                      {" "}
                      {
                        currentEtab.referencesLegalesCreation
                          .visaDirectionLegislation
                      }{" "}
                    </span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block`}>
                      Empreinte Numérique Cryptographique SHA-256
                    </span>{" "}
                    <p className={`font-mono text-[10px] break-all ${currentTheme.colors.bgCardAlt} p-2 rounded ${currentTheme.colors.textSecondary}`}>
                      {" "}
                      {
                        currentEtab.referencesLegalesCreation.hashSha256Acte
                      }{" "}
                    </p>{" "}
                  </div>{" "}
                  <div className="pt-2">
                    {" "}
                    <button
                      onClick={() => {
                        setToastMessage(
                          `Scan certifié de l'arrêté ministériel téléchargé.`,
                        );
                        setTimeout(() => setToastMessage(null), 3500);
                      }}
                      className="w-full py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      style={{
                        borderColor: currentTheme.colors.borderColorHex,
                        color: currentTheme.colors.accentPrimary,
                      }}
                    >
                      {" "}
                      <Download className="w-3.5 h-3.5" /> Consulter le Scan
                      Officiel (
                      {currentEtab.referencesLegalesCreation.scanDocumentUrl}
                      ){" "}
                    </button>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {/* Carte Fondateur & Sources de Financement */}{" "}
              <div
                className="p-5 rounded-xl border space-y-4"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div
                  className="flex items-center justify-between border-b pb-3"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <DollarSign
                      className="w-5 h-5"
                      style={{
                        color: currentTheme.colors.accentSecondary || "#8F711C",
                      }}
                    />{" "}
                    <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                      {" "}
                      Fondateur & Sources de Financement{" "}
                    </h3>{" "}
                  </div>{" "}
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold"
                    style={{
                      backgroundColor: currentTheme.colors.accentLight,
                      color: currentTheme.colors.accentPrimary,
                    }}
                  >
                    {" "}
                    Fondé en {currentEtab.fondateur.anneeFondation}{" "}
                  </span>{" "}
                </div>{" "}
                <div className="space-y-3 text-xs">
                  {" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block`}>
                      Fondateur / Promoteur
                    </span>{" "}
                    <span className={`font-bold ${currentTheme.colors.textPrimary}`}>
                      {" "}
                      {currentEtab.fondateur.nom}{" "}
                    </span>{" "}
                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${currentTheme.colors.bgCardAlt} ${currentTheme.colors.textSecondary} ml-2`}>
                      {" "}
                      Qualité: {currentEtab.fondateur.qualite}{" "}
                    </span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block`}>
                      Historique de Création
                    </span>{" "}
                    <p
                      className={`${currentTheme.colors.textSecondary} italic ${currentTheme.colors.bgCardAlt} p-2.5 rounded-lg border`}
                      style={{ borderColor: currentTheme.colors.borderColorHex }}
                    >
                      "{currentEtab.fondateur.historiqueCreation}"{" "}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block mb-1.5 font-bold`}>
                      Ventilation des Sources de Financement
                    </span>{" "}
                    <div className="space-y-2">
                      {" "}
                      {currentEtab.sourcesFinancement.map((src, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-lg border ${currentTheme.colors.bgCardAlt}`}
                          style={{ borderColor: currentTheme.colors.borderColorHex }}
                        >
                          {" "}
                          <div className="flex items-center justify-between">
                            {" "}
                            <span className={`font-bold ${currentTheme.colors.textPrimary}`}>
                              {" "}
                              {src.source === "ETATIQUE"
                                ? "🏛️ Financement Étatique"
                                : src.source === "PRIVE"
                                  ? "🏢 Financement Privé"
                                  : src.source === "ORPHELINAT"
                                    ? "👶 Orphelinat / Caritatif"
                                    : src.source === "COMMUNAUTAIRE_CGDES"
                                      ? "🤝 Communautaire (COGES)"
                                      : "🌍 Partenaires (PTF)"}{" "}
                            </span>{" "}
                            <span
                              className="font-black text-sm"
                              style={{
                                color: currentTheme.colors.accentPrimary,
                              }}
                            >
                              {" "}
                              {src.pourcentage}%{" "}
                            </span>{" "}
                          </div>{" "}
                          <p className={`text-[11px] ${currentTheme.colors.textMuted} mt-0.5`}>
                            {src.organismeResponsable}
                          </p>{" "}
                          {src.imputationBudgetaire && (
                            <span className={`text-[10px] font-mono ${currentTheme.colors.textMuted} mt-1 block`}>
                              {" "}
                              Imputation: {src.imputationBudgetaire}{" "}
                            </span>
                          )}{" "}
                        </div>
                      ))}{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            {/* Effectifs Consolidés & Répartition des Classes par Catégories */}{" "}
            <div
              className="p-5 rounded-xl border space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div
                className="flex items-center justify-between border-b pb-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Users
                    className="w-5 h-5"
                    style={{ color: currentTheme.colors.accentPrimary }}
                  />{" "}
                  <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    Effectifs Consolidés & Répartition des Classes par
                    Catégorie{" "}
                  </h3>{" "}
                </div>{" "}
                <span className={`text-xs ${currentTheme.colors.textMuted} font-semibold`}>
                  {" "}
                  Année Scolaire 2025-2026{" "}
                </span>{" "}
              </div>{" "}
              {/* 3 Blocs: Enseignants, Élèves, Administration */}{" "}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {" "}
                {/* Enseignants */}{" "}
                <div
                  className="p-4 rounded-xl border space-y-2"
                  style={{
                    backgroundColor: currentTheme.colors.accentLight + "40",
                    borderColor: currentTheme.colors.accentPrimary + "40",
                  }}
                >
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span
                      className="text-xs font-bold"
                      style={{ color: currentTheme.colors.accentPrimary }}
                    >
                      {" "}
                      Corps Enseignant{" "}
                    </span>{" "}
                    <span
                      className="text-lg font-black"
                      style={{ color: currentTheme.colors.accentPrimary }}
                    >
                      {" "}
                      {currentEtab.effectifsConsolides.enseignants.total}{" "}
                    </span>{" "}
                  </div>{" "}
                  <div className={`space-y-1 text-xs ${currentTheme.colors.textSecondary}`}>
                    {" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Hommes / Femmes:</span>{" "}
                      <span className="font-semibold">
                        {currentEtab.effectifsConsolides.enseignants.hommes} H /{" "}
                        {currentEtab.effectifsConsolides.enseignants.femmes} F
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Titulaires de l'État:</span>{" "}
                      <span className="font-semibold">
                        {
                          currentEtab.effectifsConsolides.enseignants
                            .titulairesEtat
                        }
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Contractuels de l'État:</span>{" "}
                      <span className="font-semibold">
                        {
                          currentEtab.effectifsConsolides.enseignants
                            .contractuels
                        }
                      </span>{" "}
                    </div>{" "}
                    <div
                      className="flex justify-between border-t pt-1"
                      style={{ borderColor: currentTheme.colors.borderColorHex }}
                    >
                      {" "}
                      <span>Ratio Élèves / Maître:</span>{" "}
                      <span
                        className="font-bold"
                        style={{ color: currentTheme.colors.accentPrimary }}
                      >
                        {" "}
                        {
                          currentEtab.effectifsConsolides.enseignants
                            .ratioElevesParMaitre
                        }{" "}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                {/* Élèves */}{" "}
                <div
                  className="p-4 rounded-xl border space-y-2"
                  style={{
                    backgroundColor: currentTheme.colors.accentLight + "40",
                    borderColor: currentTheme.colors.accentPrimary + "40",
                  }}
                >
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span
                      className="text-xs font-bold"
                      style={{ color: currentTheme.colors.accentPrimary }}
                    >
                      {" "}
                      Effectifs Élèves{" "}
                    </span>{" "}
                    <span
                      className="text-lg font-black"
                      style={{ color: currentTheme.colors.accentPrimary }}
                    >
                      {" "}
                      {currentEtab.effectifsConsolides.eleves.total}{" "}
                    </span>{" "}
                  </div>{" "}
                  <div className={`space-y-1 text-xs ${currentTheme.colors.textSecondary}`}>
                    {" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Garçons / Filles:</span>{" "}
                      <span className="font-semibold">
                        {currentEtab.effectifsConsolides.eleves.garcons} G /{" "}
                        {currentEtab.effectifsConsolides.eleves.filles} F
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Boursiers de l'État:</span>{" "}
                      <span className="font-semibold">
                        {currentEtab.effectifsConsolides.eleves.boursiers}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Déplacés Internes (EDI):</span>{" "}
                      <span className="font-semibold text-rose-600">
                        {
                          currentEtab.effectifsConsolides.eleves
                            .deplacesRefugiesEDI
                        }
                      </span>{" "}
                    </div>{" "}
                    <div
                      className="flex justify-between border-t pt-1"
                      style={{ borderColor: currentTheme.colors.borderColorHex }}
                    >
                      {" "}
                      <span>Orphelins pris en charge:</span>{" "}
                      <span className="font-bold">
                        {
                          currentEtab.effectifsConsolides.eleves
                            .orphelinsPrisEnCharge
                        }
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                {/* Administration */}{" "}
                <div
                  className="p-4 rounded-xl border space-y-2"
                  style={{
                    backgroundColor:
                      (currentTheme.colors.accentSecondary || "#8F711C") + "15",
                    borderColor:
                      (currentTheme.colors.accentSecondary || "#8F711C") + "40",
                  }}
                >
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span
                      className="text-xs font-bold"
                      style={{
                        color: currentTheme.colors.accentSecondary || "#8F711C",
                      }}
                    >
                      {" "}
                      Personnel Administratif{" "}
                    </span>{" "}
                    <span
                      className="text-lg font-black"
                      style={{
                        color: currentTheme.colors.accentSecondary || "#8F711C",
                      }}
                    >
                      {" "}
                      {
                        currentEtab.effectifsConsolides.administration
                          .totalStaff
                      }{" "}
                    </span>{" "}
                  </div>{" "}
                  <div className={`space-y-1 text-xs ${currentTheme.colors.textSecondary}`}>
                    {" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Direction & Adjoints:</span>{" "}
                      <span className="font-semibold">
                        {
                          currentEtab.effectifsConsolides.administration
                            .direction
                        }
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Surveillance & Censeurs:</span>{" "}
                      <span className="font-semibold">
                        {
                          currentEtab.effectifsConsolides.administration
                            .surveillanceEtCenseurs
                        }
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span>Appui & Gardiennage:</span>{" "}
                      <span className="font-semibold">
                        {
                          currentEtab.effectifsConsolides.administration
                            .appuiEtGardiennage
                        }
                      </span>{" "}
                    </div>{" "}
                    <div
                      className="flex justify-between border-t pt-1"
                      style={{ borderColor: currentTheme.colors.borderColorHex }}
                    >
                      {" "}
                      <span>Cantine & Cuisiniers:</span>{" "}
                      <span className="font-bold">
                        {
                          currentEtab.effectifsConsolides.administration
                            .cantineEtCuisiniers
                        }
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {/* Répartition des Classes par Catégories */}{" "}
              <div
                className="pt-3 border-t"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <span className={`text-xs font-bold ${currentTheme.colors.textMuted} block mb-2`}>
                  {" "}
                  Répartition des Classes par Catégories (Total:{" "}
                  {currentEtab.repartitionClasses.totalClasses} Classes){" "}
                </span>{" "}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  {" "}
                  <div
                    className={`p-3 rounded-lg border ${currentTheme.colors.bgCardAlt}`}
                    style={{ borderColor: currentTheme.colors.borderColorHex }}
                  >
                    {" "}
                    <span className={`text-[11px] ${currentTheme.colors.textMuted} block`}>
                      Écoles Primaires
                    </span>{" "}
                    <span className={`text-base font-black ${currentTheme.colors.textPrimary}`}>
                      {currentEtab.repartitionClasses.classesPrimaire}
                    </span>{" "}
                  </div>{" "}
                  <div
                    className={`p-3 rounded-lg border ${currentTheme.colors.bgCardAlt}`}
                    style={{ borderColor: currentTheme.colors.borderColorHex }}
                  >
                    {" "}
                    <span className={`text-[11px] ${currentTheme.colors.textMuted} block`}>
                      Secondaire (Collèges)
                    </span>{" "}
                    <span className={`text-base font-black ${currentTheme.colors.textPrimary}`}>
                      {currentEtab.repartitionClasses.classesCollegeSecondaire}
                    </span>{" "}
                  </div>{" "}
                  <div
                    className={`p-3 rounded-lg border ${currentTheme.colors.bgCardAlt}`}
                    style={{ borderColor: currentTheme.colors.borderColorHex }}
                  >
                    {" "}
                    <span className={`text-[11px] ${currentTheme.colors.textMuted} block`}>
                      Lycées Généraux
                    </span>{" "}
                    <span className={`text-base font-black ${currentTheme.colors.textPrimary}`}>
                      {currentEtab.repartitionClasses.classesLyceeGeneral}
                    </span>{" "}
                  </div>{" "}
                  <div
                    className={`p-3 rounded-lg border ${currentTheme.colors.bgCardAlt}`}
                    style={{ borderColor: currentTheme.colors.borderColorHex }}
                  >
                    {" "}
                    <span className={`text-[11px] ${currentTheme.colors.textMuted} block`}>
                      Caractère Technique (FPT)
                    </span>{" "}
                    <span
                      className="text-base font-black"
                      style={{ color: currentTheme.colors.accentPrimary }}
                    >
                      {" "}
                      {currentEtab.repartitionClasses.classesTechniqueFPT}{" "}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 2: DOSSIERS COMPLETS DES CLASSES */}{" "}
        {activeTab === "CLASSES" && (
          <div className="p-6 space-y-6">
            {!currentClasse ? (
              <div 
                className="p-8 text-center rounded-xl border bg-white space-y-3 shadow-xs"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <GraduationCap className={`w-8 h-8 ${currentTheme.colors.textMuted} mx-auto`} />
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary}`}>Aucune classe enregistrée pour cet établissement</h3>
                <p className={`text-xs ${currentTheme.colors.textMuted}`}>Ajoutez une première classe pour renseigner l'infrastructure de la salle, les élèves inscrits et les enseignants affectés.</p>
                <button
                  onClick={() => setActiveModal("ADD_CLASSE")}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  <PlusCircle className="w-4 h-4" /> + Créer la Première Classe
                </button>
              </div>
            ) : (
              <>
            {/* Sélecteur de Classe */}{" "}
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div>
                {" "}
                <span className={`text-xs font-bold ${currentTheme.colors.textMuted} block uppercase`}>
                  Sélection de la Classe Active
                </span>{" "}
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  {" "}
                  {currentEtab.classes.map((cl) => (
                    <button
                      key={cl.id}
                      onClick={() => setSelectedClasseId(cl.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
                      style={{
                        backgroundColor:
                          cl.id === currentClasse.id
                            ? currentTheme.colors.accentPrimary
                            : undefined,
                        color:
                          cl.id === currentClasse.id ? "#ffffff" : undefined,
                        borderColor: currentTheme.colors.borderColorHex,
                      }}
                    >
                      {" "}
                      {cl.nom} ({cl.codeClasse}){" "}
                    </button>
                  ))}{" "}
                  <button
                    onClick={() => setActiveModal("ADD_CLASSE")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs cursor-pointer"
                    style={{
                      backgroundColor: currentTheme.colors.accentPrimary,
                    }}
                  >
                    {" "}
                    <PlusCircle className="w-3.5 h-3.5" /> + Nouvelle
                    Classe{" "}
                  </button>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-md border"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  {" "}
                  Salle: {currentClasse.sallePhysique?.nomBatiment || "Bâtiment"} -{" "}
                  {currentClasse.sallePhysique?.numeroSalle || "Salle"}{" "}
                </span>{" "}
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-md border"
                  style={{
                    backgroundColor: currentTheme.colors.accentLight,
                    color: currentTheme.colors.accentPrimary,
                    borderColor: currentTheme.colors.accentPrimary + "40",
                  }}
                >
                  {" "}
                  {currentClasse.effectifEleves} Élèves inscrits{" "}
                </span>{" "}
              </div>{" "}
            </div>{" "}
            {/* Fiche Technique de la Classe Sélectionnée */}{" "}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {" "}
              {/* Salle & Structure Physique */}{" "}
              <div
                className="p-4 rounded-xl border space-y-2 text-xs"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <span className={`font-bold ${currentTheme.colors.textSecondary} flex items-center gap-1.5`}>
                  {" "}
                  <Building2
                    className="w-4 h-4"
                    style={{ color: currentTheme.colors.accentPrimary }}
                  />{" "}
                  Infrastructure & Salle Physique{" "}
                </span>{" "}
                <div className={`space-y-1 ${currentTheme.colors.textSecondary} pt-1`}>
                  {" "}
                  <div>
                    Type de structure:{" "}
                    <strong className={`${currentTheme.colors.textPrimary}`}>
                      {currentClasse.sallePhysique.typeStructure}
                    </strong>
                  </div>{" "}
                  <div>
                    Capacité tables-bancs:{" "}
                    <strong>
                      {currentClasse.sallePhysique.capaciteTablesBancs} places
                      assises
                    </strong>
                  </div>{" "}
                  <div>
                    Éclairage solaire autonome:{" "}
                    <strong>
                      {currentClasse.sallePhysique.eclairageSolaire
                        ? "✅ Oui (Panneaux 24V)"
                        : "❌ Non"}
                    </strong>
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {/* Trousse Médicale & Santé */}{" "}
              <div
                className="p-4 rounded-xl border space-y-2 text-xs"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <span className={`font-bold ${currentTheme.colors.textSecondary} flex items-center gap-1.5`}>
                  {" "}
                  <Stethoscope className="w-4 h-4 text-rose-600" /> Outils
                  Médicaux & Santé de la Classe{" "}
                </span>{" "}
                <div className={`space-y-1 ${currentTheme.colors.textSecondary} pt-1`}>
                  {" "}
                  <div>
                    Trousse de premiers secours:{" "}
                    <strong
                      className={
                        currentClasse.trousseMedicaleClasse.estComplete
                          ? "text-emerald-600 font-bold"
                          : "text-amber-600 font-bold"
                      }
                    >
                      {" "}
                      {currentClasse.trousseMedicaleClasse.estComplete
                        ? "Complète & Conforme"
                        : "À Réapprovisionner"}{" "}
                    </strong>
                  </div>{" "}
                  <div>
                    Responsable désigné:{" "}
                    <strong>
                      {currentClasse.trousseMedicaleClasse.responsableTrousse}
                    </strong>
                  </div>{" "}
                  <div>
                    CSI le plus proche:{" "}
                    <strong>
                      {currentEtab.santeScolaire.centreSanteNom} (
                      {currentEtab.santeScolaire.distanceKm} km)
                    </strong>
                  </div>{" "}
                  <div>
                    Médecin référent:{" "}
                    <strong className="text-rose-600">
                      {currentEtab.santeScolaire.medecinOuMajorReferent} (
                      {currentEtab.santeScolaire.telephoneUrgenceAmbulance})
                    </strong>
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {/* Visite Inspecteur & Suivi */}{" "}
              <div
                className="p-4 rounded-xl border space-y-2 text-xs"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className={`font-bold ${currentTheme.colors.textSecondary} flex items-center gap-1.5`}>
                    {" "}
                    <BadgeCheck className="w-4 h-4 text-amber-600" />{" "}
                    Inspections Pédagogiques{" "}
                  </span>{" "}
                  <button
                    onClick={() => setActiveModal("ADD_INSPECTION")}
                    className="px-2 py-0.5 rounded text-[10px] font-bold text-white flex items-center gap-1 shadow-xs cursor-pointer"
                    style={{
                      backgroundColor: currentTheme.colors.accentPrimary,
                    }}
                  >
                    {" "}
                    <PlusCircle className="w-3 h-3" /> + Visite{" "}
                  </button>{" "}
                </div>{" "}
                <div className={`space-y-1 ${currentTheme.colors.textSecondary} pt-1`}>
                  {" "}
                  <div>
                    Prochaine visite:{" "}
                    <strong className="text-amber-600 font-bold">
                      {currentClasse.inspections.prochaineVisiteProgrammee.date}
                    </strong>
                  </div>{" "}
                  <div>
                    Inspecteur:{" "}
                    <strong>
                      {
                        currentClasse.inspections.prochaineVisiteProgrammee
                          .inspecteurNom
                      }
                    </strong>
                  </div>{" "}
                  <div>
                    Ordre du jour:{" "}
                    <strong>
                      {
                        currentClasse.inspections.prochaineVisiteProgrammee
                          .ordreDuJour
                      }
                    </strong>
                  </div>{" "}
                  <div>
                    Statut:{" "}
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                      {
                        currentClasse.inspections.prochaineVisiteProgrammee
                          .statut
                      }
                    </span>
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            {/* Section A: Les Enseignants de la Classe (Dossier Complet) */}{" "}
            <div
              className="p-5 rounded-xl border space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div
                className="flex items-center justify-between border-b pb-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Users
                    className="w-5 h-5"
                    style={{ color: currentTheme.colors.accentPrimary }}
                  />{" "}
                  <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    Enseignants Affectés à la Classe (Dossier Complet Vérifiable
                    à l'Administration){" "}
                  </h3>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <button
                    onClick={() => setActiveModal("ADD_ENSEIGNANT")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    style={{
                      backgroundColor: currentTheme.colors.accentPrimary,
                    }}
                  >
                    {" "}
                    <PlusCircle className="w-3.5 h-3.5" /> + Affecter un
                    Enseignant{" "}
                  </button>{" "}
                  <span className={`text-xs ${currentTheme.colors.textMuted}`}>
                    {" "}
                    {currentClasse.enseignants.length} Enseignant(s){" "}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {" "}
                {currentClasse.enseignants.map((ens) => (
                  <div
                    key={ens.matricule}
                    className={`p-4 rounded-xl border ${currentTheme.colors.border} ${currentTheme.colors.bgCardAlt} space-y-2 text-xs`}
                  >
                    {" "}
                    <div className="flex items-start justify-between">
                      {" "}
                      <div>
                        {" "}
                        <span className={`font-mono text-[10px] font-bold ${currentTheme.colors.textMuted}`}>
                          {ens.matricule}
                        </span>{" "}
                        <h4 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                          {ens.prenom} {ens.nom}
                        </h4>{" "}
                        <span className="text-[11px] text-blue-600 font-semibold">
                          {ens.matierePrincipale} ({ens.volumeHoraireHebdo}
                          h/semaine)
                        </span>{" "}
                      </div>{" "}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        {" "}
                        <CheckCircle2 className="w-3 h-3" /> Dossier
                        Vérifié{" "}
                      </span>{" "}
                    </div>{" "}
                    <div className={`space-y-1 ${currentTheme.colors.textSecondary} pt-2 border-t ${currentTheme.colors.border}`}>
                      {" "}
                      <div>
                        Corps: <strong>{ens.corps}</strong> | Grade:{" "}
                        <strong>{ens.gradeEchelon}</strong>
                      </div>{" "}
                      <div>
                        Diplôme académique:{" "}
                        <strong>{ens.diplomeAcademique}</strong>
                      </div>{" "}
                      <div>
                        Diplôme pédagogique:{" "}
                        <strong className="text-emerald-700 ">
                          {ens.diplomePedagogique}
                        </strong>
                      </div>{" "}
                      <div>
                        Acte d'affectation officiel:{" "}
                        <strong className="font-mono">
                          {ens.acteAffectationOfficiel}
                        </strong>
                      </div>{" "}
                      <div>
                        Prise de service:{" "}
                        <strong>{ens.datePriseService}</strong> | Contact:{" "}
                        <strong>{ens.contactTelephone}</strong>
                      </div>{" "}
                    </div>{" "}
                  </div>
                ))}{" "}
              </div>{" "}
            </div>{" "}
            {/* Section B: Liste des Élèves de la Classe (Dossiers Complets Conformes au Ministère) */}{" "}
            <div className={`p-5 rounded-xl border ${currentTheme.colors.border} space-y-4`}>
              {" "}
              <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b ${currentTheme.colors.border} pb-3`}>
                {" "}
                <div>
                  {" "}
                  <h3 className={`font-bold text-sm flex items-center gap-2 ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    <GraduationCap className="w-5 h-5 text-emerald-600" />{" "}
                    Registre des Élèves Inscrits (Dossier Complet Vérifiable
                    selon la Loi){" "}
                  </h3>{" "}
                  <p className={`text-xs ${currentTheme.colors.textMuted}`}>
                    {" "}
                    Chaque dossier contient l'acte de naissance certifié ANId,
                    l'INE/NINA unique, la fiche santé et le tuteur légal.{" "}
                  </p>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <button
                    onClick={() => setActiveModal("ADD_ELEVE")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    style={{
                      backgroundColor: currentTheme.colors.accentPrimary,
                    }}
                  >
                    {" "}
                    <PlusCircle className="w-3.5 h-3.5" /> + Inscrire un Élève
                    (Dossier Officiel){" "}
                  </button>{" "}
                  <MinisterialExportButton
                    title={`Registre Nominatif des Élèves - Classe : ${currentClasse.nom}`}
                    subtitle={`Établissement : ${currentEtab.nom} (${currentEtab.codeUEI}) · Année 2025-2026`}
                    category="REGISTRE OFFICIEL SCOLAIRE - ANID/INE"
                    legalBase="Loi N° 98-12 d'Orientation du Système Éducatif Nigérien & Arrêté N° 0117/MEN/SG"
                    themeColor="EMERAUDE"
                    buttonLabel="Exporter PDF Classe"
                    variant="outline"
                    filename={`REGISTRE_ELEVES_${currentClasse.nom.replace(/[^a-zA-Z0-9]/g, '_')}_${currentEtab.codeUEI}`}
                    columns={[
                      { header: "IDENTIFIANT INE", key: "ine", width: 1.3 },
                      { header: "NOM & PRÉNOM", key: "nomPrenom", width: 2.2, format: (_v, r) => `${r.nom} ${r.prenom}` },
                      { header: "GENRE", key: "genre", width: 0.8, align: "center" },
                      { header: "DATE NAISSANCE", key: "dateNaissance", width: 1.2 },
                      { header: "LIEU NAISSANCE", key: "lieuNaissance", width: 1.4 },
                      { header: "ACTE ANID", key: "acteNaissance", width: 1.2, format: (_v, r) => r.acteNaissance?.numeroRegistre || 'N/A' },
                      { header: "TUTEUR & CONTACT", key: "tuteur", width: 1.8, format: (_v, r) => `${r.tuteur?.nomComplet || ''} (${r.tuteur?.telephone || ''})` },
                      { header: "GROUPE SANGUIN", key: "sante", width: 1, align: "center", format: (_v, r) => r.sante?.groupeSanguin || '-' },
                      { header: "STATUT", key: "statut", width: 1, format: (_v, r) => r.dossierReglementaire?.statutInscription || 'REGULIER' }
                    ]}
                    data={currentClasse.eleves}
                    metrics={[
                      { label: "Effectif Total", value: currentClasse.eleves.length },
                      { label: "Filles", value: currentClasse.eleves.filter(e => e.genre === 'F').length },
                      { label: "Garçons", value: currentClasse.eleves.filter(e => e.genre === 'M').length },
                      { label: "Dossiers Réguliers", value: currentClasse.eleves.filter(e => e.dossierReglementaire?.statutInscription === 'REGULIER').length }
                    ]}
                    notes={[
                      "Registre officiel certifié conforme au Décret N° 2021-349/PRN.",
                      "Chaque élève dispose d'un identifiant national d'éducation (INE) rattaché à son acte de naissance ANId."
                    ]}
                  />
                  <span
                    className={`text-xs px-2.5 py-1 rounded border font-bold ${currentTheme.colors.textSecondary}`}
                    style={{ borderColor: currentTheme.colors.borderColorHex }}
                  >
                    {" "}
                    Total: {currentClasse.eleves.length} élèves{" "}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`border-b ${currentTheme.colors.border} ${currentTheme.colors.bgCardAlt} ${currentTheme.colors.textSecondary} font-bold`}>
                      <th className="py-2.5 px-3">Identifiant INE / NINA</th>
                      <th className="py-2.5 px-3">Nom & Prénom</th>
                      <th className="py-2.5 px-3">Genre</th>
                      <th className="py-2.5 px-3">Date & Lieu de Naissance</th>
                      <th className="py-2.5 px-3">Acte Naissance ANId</th>
                      <th className="py-2.5 px-3">Tuteur Légal & Contact</th>
                      <th className="py-2.5 px-3">Santé / Sang</th>
                      <th className="py-2.5 px-3">Statut Dossier</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${currentTheme.colors.border.replace('border-', 'divide-')}`}>
                    {currentClasse.eleves.map((el) => (
                      <tr
                        key={el.id}
                        className={`hover:${currentTheme.colors.bgCardAlt} transition-colors`}
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">
                          {el.ine}
                        </td>
                        <td className={`py-2.5 px-3 font-bold ${currentTheme.colors.textPrimary}`}>
                          {el.nom} {el.prenom}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${el.genre === "F" ? "bg-pink-100 text-pink-700" : "bg-blue-100 text-blue-700"}`}
                          >
                            {el.genre === "F" ? "Fille" : "Garçon"}
                          </span>
                        </td>
                        <td className={`py-2.5 px-3 ${currentTheme.colors.textSecondary}`}>
                          {el.dateNaissance} à {el.lieuNaissance}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`font-mono text-[10px] block ${currentTheme.colors.textSecondary}`}>
                            N° {el.acteNaissance.numeroRegistre}
                          </span>
                          <span className="text-[10px] text-emerald-600 flex items-center gap-1 font-semibold">
                            <CheckCircle2 className="w-3 h-3" /> Certifié ANId ({el.acteNaissance.communeDeclaration})
                          </span>
                        </td>
                        <td className={`py-2.5 px-3 ${currentTheme.colors.textSecondary}`}>
                          <span className={`font-bold ${currentTheme.colors.textPrimary} block`}>
                            {el.tuteur.nomComplet} ({el.tuteur.lienParente})
                          </span>
                          <span className={`text-[10px] ${currentTheme.colors.textMuted}`}>
                            {el.tuteur.telephone} - {el.tuteur.adresseVillageHameau}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-bold text-rose-600">
                            {el.sante.groupeSanguin}
                          </span>
                          <span className={`text-[10px] ${currentTheme.colors.textMuted} block`}>
                            {el.sante.allergiesOuMaladies}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1 w-fit">
                            <FileCheck2 className="w-3 h-3" /> Vérifié Admin
                          </span>
                          <span className={`text-[9px] ${currentTheme.colors.textMuted} block mt-0.5`}>
                            Livret: {el.dossierReglementaire.livretScolaireArchivé ? "Archivé" : "En cours"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>{" "}
            </div>{" "}
            {/* Section C: Liste des Équipements Scolaires Nécessaires */}{" "}
            <div
              className="p-5 rounded-xl border space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Briefcase className="w-5 h-5 text-amber-600" />{" "}
                  <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    Liste des Équipements Scolaires Indispensables au Bon
                    Fonctionnement des Cours{" "}
                  </h3>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <button
                    onClick={() => setActiveModal("ADD_EQUIPEMENT")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: currentTheme.colors.accentPrimary,
                    }}
                  >
                    {" "}
                    <PlusCircle className="w-3.5 h-3.5" /> + Ajouter un
                    Équipement{" "}
                  </button>{" "}
                  <span className={`text-xs ${currentTheme.colors.textMuted} whitespace-nowrap`}>
                    {" "}
                    Inventaire DIES / DRFM{" "}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {" "}
                {currentClasse.equipements.map((eq) => (
                  <div
                    key={eq.id}
                    className={`p-3.5 rounded-xl border ${currentTheme.colors.border} ${currentTheme.colors.bgCardAlt} space-y-2 text-xs`}
                  >
                    {" "}
                    <div className="flex items-start justify-between">
                      {" "}
                      <h4 className={`font-bold ${currentTheme.colors.textPrimary}`}>
                        {eq.designation}
                      </h4>{" "}
                      {eq.critiquePourCours && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">
                          {" "}
                          Critique{" "}
                        </span>
                      )}{" "}
                    </div>{" "}
                    <div className={`flex items-baseline justify-between ${currentTheme.colors.textSecondary}`}>
                      {" "}
                      <span>Disponible / Requis:</span>{" "}
                      <strong className={`text-sm font-black ${currentTheme.colors.textPrimary}`}>
                        {" "}
                        {eq.quantiteDisponible} / {eq.quantiteRequise}{" "}
                        {eq.unite}{" "}
                      </strong>{" "}
                    </div>{" "}
                    <div className={`flex justify-between items-center pt-2 border-t ${currentTheme.colors.border} text-[10px]`}>
                      {" "}
                      <span className={`${currentTheme.colors.textMuted}`}>
                        État: {eq.etat}
                      </span>{" "}
                      <span className={`${currentTheme.colors.textMuted}`}>
                        {eq.dateDernierInventaire}
                      </span>{" "}
                    </div>{" "}
                  </div>
                ))}{" "}
              </div>{" "}
            </div>{" "}
            </>
            )}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 3: SANTÉ SCOLAIRE & VACCINATIONS */}{" "}
        {activeTab === "SANTE_SCOLAIRE" && (
          <div className="p-6">
            {" "}
            <EtablissementSanteScolaire
              etablissementId={currentEtab.id}
              etablissementNom={currentEtab.nom}
              santeInfo={{
                centreSanteNom: currentEtab.santeScolaire.centreSanteNom,
                typeStructureSante:
                  currentEtab.santeScolaire.typeStructureSante,
                distanceKm: currentEtab.santeScolaire.distanceKm,
                medecinOuMajorReferent:
                  currentEtab.santeScolaire.medecinOuMajorReferent,
                telephoneUrgenceAmbulance:
                  currentEtab.santeScolaire.telephoneUrgenceAmbulance,
              }}
              allEtablissements={etablissements}
              allElevesMedical={allElevesMedical}
              allPharmacieStock={allPharmacies}
              elevesMedical={allElevesMedical[currentEtab.id] || []}
              pharmacieStock={allPharmacies[currentEtab.id] || []}
              campagnesVaccination={campagnesVaccination}
              onSelectEtablissement={(etabId) => {
                setSelectedEtabId(etabId);
              }}
              onUpdateElevesMedical={(updated) => {
                setAllElevesMedical((prev) => ({
                  ...prev,
                  [currentEtab.id]: updated,
                }));
              }}
              onUpdatePharmacie={(updated) => {
                setAllPharmacies((prev) => ({
                  ...prev,
                  [currentEtab.id]: updated,
                }));
              }}
              theme={currentTheme}
              onShowToast={(msg) => {
                setToastMessage(msg);
                setTimeout(() => setToastMessage(null), 4000);
              }}
            />{" "}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 4: INVENTAIRE MOBILIER & ALERTES STOCK */}{" "}
        {activeTab === "INVENTAIRE_MOBILIER" && (
          <div className="p-6">
            {" "}
            <EtablissementInventaireMobilier
              etablissementId={currentEtab.id}
              etablissementNom={currentEtab.nom}
              inventaire={allInventaires[currentEtab.id] || []}
              onUpdateInventaire={(updated) => {
                setAllInventaires((prev) => ({
                  ...prev,
                  [currentEtab.id]: updated,
                }));
              }}
              theme={currentTheme}
              onShowToast={(msg) => {
                setToastMessage(msg);
                setTimeout(() => setToastMessage(null), 4000);
              }}
            />{" "}
          </div>
        )}{" "}
        {/* CONTENU ONGLET: GESTION DE LA BIBLIOTHÈQUE SCOLAIRE & PRÊTS DE MANUELS */}{" "}
        {activeTab === "BIBLIOTHEQUE_MANUELS" && (
          <div className="p-6">
            <EtablissementBibliothequeManuels
              etablissementId={currentEtab.id}
              etablissementNom={currentEtab.nom}
              currentEtab={currentEtab}
              theme={currentTheme}
              onShowToast={(msg) => {
                setToastMessage(msg);
                setTimeout(() => setToastMessage(null), 4000);
              }}
            />
          </div>
        )}{" "}
        {/* CONTENU ONGLET: BIBLIOTHÈQUE NUMÉRIQUE, TABLETTES & INVENTAIRE PAR CYCLE */}{" "}
        {activeTab === "BIBLIOTHEQUE_NUMERIQUE" && (
          <div className="p-6">
            <EtablissementBibliothequeNumerique
              etablissementId={currentEtab.id}
              etablissementNom={currentEtab.nom}
              currentEtab={currentEtab}
              theme={currentTheme}
              onShowToast={(msg) => {
                setToastMessage(msg);
                setTimeout(() => setToastMessage(null), 4000);
              }}
            />
          </div>
        )}{" "}
        {/* CONTENU ONGLET: GESTION FINANCIÈRE, FRAIS, SUBVENTIONS & SALAIRES */}{" "}
        {activeTab === "GESTION_FINANCIERE" && (
          <div className="p-6">
            <EtablissementGestionFinanciere
              etablissementId={currentEtab.id}
              etablissementNom={currentEtab.nom}
              currentEtab={currentEtab}
              theme={currentTheme}
              onShowToast={(msg) => {
                setToastMessage(msg);
                setTimeout(() => setToastMessage(null), 4000);
              }}
            />
          </div>
        )}{" "}
        {/* CONTENU ONGLET 5: CAHIERS DE PRÉPARATION & LIVRES ATTRIBUÉS */}{" "}
        {activeTab === "LIVRES_PREP" && (
          <div className="p-6 space-y-6">
            {!currentClasse ? (
              <div 
                className="p-8 text-center rounded-xl border bg-white space-y-3 shadow-xs"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <BookOpen className={`w-8 h-8 ${currentTheme.colors.textMuted} mx-auto`} />
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary}`}>Aucune classe sélectionnée</h3>
                <p className={`text-xs ${currentTheme.colors.textMuted}`}>Veuillez d'abord configurer une classe pour gérer les cahiers de préparation et les livres scolaires.</p>
                <button
                  onClick={() => setActiveModal("ADD_CLASSE")}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  <PlusCircle className="w-4 h-4" /> + Créer une Classe
                </button>
              </div>
            ) : (
              <>
            {/* Header avec boutons d'actions */}{" "}
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div>
                {" "}
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  {" "}
                  <FileText
                    className="w-5 h-5"
                    style={{ color: currentTheme.colors.accentPrimary }}
                  />{" "}
                  Cahiers de Préparation de l'Enseignant & Attribution des
                  Manuels Scolaires{" "}
                </h3>{" "}
                <p className={`text-xs ${currentTheme.colors.textMuted}`}>
                  {" "}
                  Classe active: <strong>{currentClasse.nom}</strong> (
                  {currentEtab.nom}). Progression annuelle:{" "}
                  {currentClasse.cahierPreparation?.progressionNationalePct || 0}
                  %.{" "}
                </p>{" "}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <button
                  onClick={() => setShowPrepModal(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs transition-all cursor-pointer"
                  style={{
                    backgroundColor:
                      currentTheme.colors.accentSecondary || "#8F711C",
                  }}
                >
                  {" "}
                  <PlusCircle className="w-4 h-4" /> Nouvelle Fiche
                  Pédagogique{" "}
                </button>{" "}
                <button
                  onClick={() => setShowAddLivreModal(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs transition-all cursor-pointer"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  {" "}
                  <BookOpen className="w-4 h-4" /> Attribuer un Livre à un
                  Élève{" "}
                </button>{" "}
              </div>{" "}
            </div>{" "}
            {/* Partie 1: Fiches du Cahier de Préparation */}{" "}
            <div
              className="p-5 rounded-xl border space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div
                className="flex items-center justify-between border-b pb-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <FileText
                    className="w-5 h-5"
                    style={{
                      color: currentTheme.colors.accentSecondary || "#8F711C",
                    }}
                  />{" "}
                  <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    Cahier Journal & Fiches Didactiques de Préparation de
                    Leçons{" "}
                  </h3>{" "}
                </div>{" "}
                <span className={`text-xs ${currentTheme.colors.textMuted} font-semibold`}>
                  {" "}
                  Semaine: {currentClasse.cahierPreparation.semaineEnCours} |
                  Visa Dir:{" "}
                  {
                    currentClasse.cahierPreparation
                      .derniereVerificationDirecteur
                  }{" "}
                </span>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                {currentClasse.cahierPreparation.fichesPedagogiques.map(
                  (fp) => (
                    <div
                      key={fp.id}
                      className={`p-4 rounded-xl border ${currentTheme.colors.bgCardAlt} space-y-2 text-xs`}
                      style={{ borderColor: currentTheme.colors.borderColorHex }}
                    >
                      {" "}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        {" "}
                        <div>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span
                              className="px-2 py-0.5 rounded text-[10px] font-bold"
                              style={{
                                backgroundColor:
                                  currentTheme.colors.accentLight,
                                color: currentTheme.colors.accentPrimary,
                              }}
                            >
                              {" "}
                              {fp.matiere}{" "}
                            </span>{" "}
                            <span className={`${currentTheme.colors.textMuted} text-[11px] font-semibold`}>
                              Date prévue: {fp.datePrevue} ({fp.dureeMinutes}{" "}
                              min)
                            </span>{" "}
                          </div>{" "}
                          <h4 className={`font-black text-sm ${currentTheme.colors.textPrimary} mt-1`}>
                            {fp.titreLecon}
                          </h4>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          {fp.visaDirecteur ? (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              {" "}
                              <BadgeCheck className="w-3.5 h-3.5" /> Visé par la
                              Direction{" "}
                            </span>
                          ) : (
                            <button
                              onClick={() => handleViserPrep(fp.id)}
                              className="px-3 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer text-white shadow-xs"
                              style={{
                                backgroundColor:
                                  currentTheme.colors.accentPrimary,
                              }}
                            >
                              {" "}
                              Apposer Visa Directeur{" "}
                            </button>
                          )}{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className={`grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 ${currentTheme.colors.textSecondary}`}>
                        {" "}
                        <div>
                          {" "}
                          <span className={`${currentTheme.colors.textMuted} font-semibold block text-[10px]`}>
                            Objectifs Opérationnels:
                          </span>{" "}
                          <p>{fp.objectifsOperationnels}</p>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <span className={`${currentTheme.colors.textMuted} font-semibold block text-[10px]`}>
                            Matériel Didactique:
                          </span>{" "}
                          <p>{fp.materielDidactiqueUtilise}</p>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <span className={`${currentTheme.colors.textMuted} font-semibold block text-[10px]`}>
                            Évaluation Formative:
                          </span>{" "}
                          <p>{fp.evaluationFormative}</p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  ),
                )}{" "}
              </div>{" "}
            </div>{" "}
            {/* Partie 2: Livres Attribués aux Élèves */}{" "}
            <div
              className="p-5 rounded-xl border space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div>
                  {" "}
                  <h3 className={`font-bold text-sm flex items-center gap-2 ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    <BookOpen
                      className="w-5 h-5"
                      style={{ color: currentTheme.colors.accentPrimary }}
                    />{" "}
                    Manuels & Livres Scolaires Prêtés aux Élèves{" "}
                  </h3>{" "}
                  <p className={`text-xs ${currentTheme.colors.textMuted}`}>
                    {" "}
                    Transparence totale: chaque élève et parent d'élève peut
                    vérifier la liste des livres qui lui sont confiés par
                    matière et par enseignant.{" "}
                  </p>{" "}
                </div>{" "}
                {/* Filtre par élève pour simuler la vue élève */}{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <span className={`text-xs ${currentTheme.colors.textMuted} whitespace-nowrap`}>
                    Vue Élève:
                  </span>{" "}
                  <select
                    value={selectedElevePourLivres}
                    onChange={(e) => setSelectedElevePourLivres(e.target.value)}
                    className={`px-2.5 py-1.5 text-xs rounded-lg border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:ring-1 focus:ring-emerald-500`}
                  >
                    {" "}
                    <option value="TOUS">
                      Tous les livres de la classe (
                      {currentClasse.livresAttribues.length})
                    </option>{" "}
                    {currentClasse.eleves.map((el) => (
                      <option key={el.id} value={el.id}>
                        {el.prenom} {el.nom}
                      </option>
                    ))}{" "}
                  </select>{" "}
                </div>{" "}
              </div>{" "}
              {/* Tableau des Livres Attribués */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`border-b ${currentTheme.colors.border} ${currentTheme.colors.bgCardAlt} ${currentTheme.colors.textSecondary} font-bold`}>
                      <th className="py-2 px-3">Code Inventaire</th>
                      <th className="py-2 px-3">Titre du Livre</th>
                      <th className="py-2 px-3">Matière</th>
                      <th className="py-2 px-3">Élève Destinataire</th>
                      <th className="py-2 px-3">Enseignant Affecteur</th>
                      <th className="py-2 px-3">Date Prêt</th>
                      <th className="py-2 px-3">État du Livre</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${currentTheme.colors.border.replace('border-', 'divide-')}`}>
                    {currentClasse.livresAttribues
                      .filter(
                        (l) =>
                          selectedElevePourLivres === "TOUS" ||
                          l.eleveId === selectedElevePourLivres,
                      )
                      .map((livre) => (
                        <tr
                          key={livre.id}
                          className={`hover:${currentTheme.colors.bgCardAlt} transition-colors`}
                        >
                          <td className="py-2.5 px-3 font-mono text-emerald-700 font-bold">
                            {livre.codeInventaire}
                          </td>
                          <td className={`py-2.5 px-3 font-bold ${currentTheme.colors.textPrimary}`}>
                            {livre.titreLivre}
                          </td>
                          <td className={`py-2.5 px-3 ${currentTheme.colors.textSecondary}`}>
                            {livre.matiere}
                          </td>
                          <td className={`py-2.5 px-3 font-semibold ${currentTheme.colors.textPrimary}`}>
                            {livre.eleveNom}
                          </td>
                          <td className="py-2.5 px-3 text-blue-600">
                            {livre.enseignantAttributionNom}
                          </td>
                          <td className={`py-2.5 px-3 ${currentTheme.colors.textMuted}`}>
                            {livre.dateAttribution}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${livre.etatLivre === "NEUF" ? "bg-emerald-100 text-emerald-800" : livre.etatLivre === "BON_ETAT" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"}`}
                            >
                              {livre.etatLivre}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>{" "}
            </div>{" "}
            </>
            )}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 4: ADMINISTRATION & PERSONNEL STAFF */}{" "}
        {activeTab === "ADMIN_STAFF" && (
          <div className="p-6 space-y-6">
            {" "}
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div>
                {" "}
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary}`}>
                  {" "}
                  Administration de l'Établissement & Personnel d'Appui
                  (Dossiers Complets Vérifiables){" "}
                </h3>{" "}
                <p className={`text-xs ${currentTheme.colors.textMuted}`}>
                  {" "}
                  Directeur, Censeurs, Surveillants généraux, Économes et
                  Gardiens homologués avec arrêtés de nomination.{" "}
                </p>{" "}
              </div>{" "}
              <button
                onClick={() => setActiveModal("ADD_STAFF")}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: currentTheme.colors.accentPrimary }}
              >
                {" "}
                <PlusCircle className="w-3.5 h-3.5" /> + Inscrire un Membre du
                Staff{" "}
              </button>{" "}
            </div>{" "}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {" "}
              {(currentEtab.administrationStaff || []).map((st) => (
                <div
                  key={st.matricule}
                  className={`p-5 rounded-xl border ${currentTheme.colors.border} ${currentTheme.colors.bgCardAlt} space-y-3 text-xs`}
                >
                  {" "}
                  <div className="flex items-start justify-between">
                    {" "}
                    <div>
                      {" "}
                      <span className={`font-mono text-[10px] font-bold ${currentTheme.colors.textMuted}`}>
                        {st.matricule}
                      </span>{" "}
                      <h4 className={`font-black text-sm ${currentTheme.colors.textPrimary}`}>
                        {st.prenom} {st.nom}
                      </h4>{" "}
                      <span className="text-emerald-700  font-bold block mt-0.5">
                        {st.fonctionOfficielle}
                      </span>{" "}
                    </div>{" "}
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                      {" "}
                      <FileCheck2 className="w-3 h-3" /> Dossier Complet
                      Vérifié{" "}
                    </span>{" "}
                  </div>{" "}
                  <div className={`space-y-1.5 pt-2 border-t ${currentTheme.colors.border} ${currentTheme.colors.textSecondary}`}>
                    {" "}
                    <div>
                      Arrêté de nomination:{" "}
                      <strong className="font-mono">
                        {st.arreteNomination}
                      </strong>
                    </div>{" "}
                    <div>
                      Diplôme vérifié: <strong>{st.diplomeVerifie}</strong>
                    </div>{" "}
                    <div>
                      Date de prise de service:{" "}
                      <strong>{st.datePriseService}</strong>
                    </div>{" "}
                    <div className={`flex items-center gap-4 pt-1 ${currentTheme.colors.textMuted}`}>
                      {" "}
                      <span>📞 {st.telephoneProfessionnel}</span>{" "}
                      <span>✉️ {st.emailOfficiel}</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>
              ))}{" "}
            </div>{" "}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 5: LE COGES */}{" "}
        {activeTab === "COGES" && (
          <div className="p-6 space-y-6">
            {" "}
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div>
                {" "}
                <h3 className={`font-bold text-base flex items-center gap-2 ${currentTheme.colors.textPrimary}`}>
                  {" "}
                  <Shield
                    className="w-5 h-5"
                    style={{ color: currentTheme.colors.accentPrimary }}
                  />{" "}
                  Comité de Gestion de l'Établissement Scolaire (COGES /
                  CGDES){" "}
                </h3>{" "}
                <p className={`text-xs ${currentTheme.colors.textMuted}`}>
                  {" "}
                  Dossier complet d'homologation ministérielle, bureau exécutif
                  élu, compte Trésor et suivi financier.{" "}
                </p>{" "}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <button
                  onClick={() => setActiveModal("EDIT_COGES")}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  {" "}
                  <Shield className="w-3.5 h-3.5" /> Mettre à Jour le Bureau
                  COGES{" "}
                </button>{" "}
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold border"
                  style={{
                    backgroundColor: currentTheme.colors.accentLight,
                    color: currentTheme.colors.accentPrimary,
                    borderColor: currentTheme.colors.accentPrimary + "40",
                  }}
                >
                  {" "}
                  {currentEtab.coges.statutHomologation}{" "}
                </span>{" "}
              </div>{" "}
            </div>{" "}
            {/* Bureau Exécutif & Arrêté */}{" "}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {" "}
              {/* Bureau Élu */}{" "}
              <div className={`p-5 rounded-xl border ${currentTheme.colors.border} space-y-3 text-xs`}>
                {" "}
                <h4 className={`font-bold ${currentTheme.colors.textPrimary} border-b ${currentTheme.colors.border} pb-2 flex items-center gap-2`}>
                  {" "}
                  <Users className="w-4 h-4 text-emerald-600" /> Membres du
                  Bureau Exécutif Élu en AG{" "}
                </h4>{" "}
                <div className="space-y-2">
                  {" "}
                  <div className={`p-2 rounded ${currentTheme.colors.bgCardAlt}`}>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block text-[10px]`}>
                      Président(e) (Représentant Parents APE)
                    </span>{" "}
                    <strong className={`${currentTheme.colors.textPrimary}`}>
                      {currentEtab.coges.bureauExecutif.presidentNom}
                    </strong>{" "}
                  </div>{" "}
                  <div className={`p-2 rounded ${currentTheme.colors.bgCardAlt}`}>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block text-[10px]`}>
                      Trésorier(ère)
                    </span>{" "}
                    <strong className={`${currentTheme.colors.textPrimary}`}>
                      {currentEtab.coges.bureauExecutif.tresorierNom}
                    </strong>{" "}
                  </div>{" "}
                  <div className={`p-2 rounded ${currentTheme.colors.bgCardAlt}`}>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block text-[10px]`}>
                      Secrétaire Général(e)
                    </span>{" "}
                    <strong className={`${currentTheme.colors.textPrimary}`}>
                      {currentEtab.coges.bureauExecutif.secretaireNom}
                    </strong>{" "}
                  </div>{" "}
                  <div className={`p-2 rounded ${currentTheme.colors.bgCardAlt}`}>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block text-[10px]`}>
                      Représentante Mères Éducatrices (AME)
                    </span>{" "}
                    <strong className={`${currentTheme.colors.textPrimary}`}>
                      {
                        currentEtab.coges.bureauExecutif
                          .representantMeresEducatricesAME
                      }
                    </strong>{" "}
                  </div>{" "}
                  <div className={`p-2 rounded ${currentTheme.colors.bgCardAlt}`}>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block text-[10px]`}>
                      Représentant du Corps Enseignant
                    </span>{" "}
                    <strong className={`${currentTheme.colors.textPrimary}`}>
                      {currentEtab.coges.bureauExecutif.representantEnseignants}
                    </strong>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {/* Légalité, Finances & Projets */}{" "}
              <div className={`p-5 rounded-xl border ${currentTheme.colors.border} space-y-4 text-xs`}>
                {" "}
                <h4 className={`font-bold ${currentTheme.colors.textPrimary} border-b ${currentTheme.colors.border} pb-2 flex items-center gap-2`}>
                  {" "}
                  <DollarSign className="w-4 h-4 text-amber-600" /> Homologation
                  Légale & Trésorerie Sécurisée{" "}
                </h4>{" "}
                <div className="space-y-2">
                  {" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block`}>
                      Arrêté Préfectoral / DDEN d'Homologation:
                    </span>{" "}
                    <strong className={`${currentTheme.colors.textPrimary}`}>
                      {currentEtab.coges.arreteHomologationNumero}
                    </strong>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} block`}>
                      Compte Bancaire Officiel (Trésor Public):
                    </span>{" "}
                    <span className="font-mono font-bold text-emerald-700 ">
                      {currentEtab.coges.compteBancaireTresor}
                    </span>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {" "}
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                      {" "}
                      <span className={`text-[10px] ${currentTheme.colors.textMuted} block`}>
                        Solde Actuel Trésor
                      </span>{" "}
                      <span className="text-sm font-black text-emerald-700">
                        {currentEtab.coges.soldeAnnuelFCFA.toLocaleString(
                          "fr-FR",
                        )}{" "}
                        FCFA
                      </span>{" "}
                    </div>{" "}
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                      {" "}
                      <span className={`text-[10px] ${currentTheme.colors.textMuted} block`}>
                        Budget Annuel Entretien
                      </span>{" "}
                      <span className="text-sm font-black text-amber-700">
                        {currentEtab.coges.budgetAnnuelEntretienFCFA.toLocaleString(
                          "fr-FR",
                        )}{" "}
                        FCFA
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="pt-2">
                    {" "}
                    <span className={`${currentTheme.colors.textMuted} font-bold block mb-1`}>
                      Projets Communautaires Réalisés ou en Cours:
                    </span>{" "}
                    <ul className="space-y-1">
                      {" "}
                      {currentEtab.coges.projetsCommunautairesEnCours.map(
                        (p, idx) => (
                          <li
                            key={idx}
                            className={`flex items-center gap-2 ${currentTheme.colors.textSecondary}`}
                          >
                            {" "}
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />{" "}
                            {p}{" "}
                          </li>
                        ),
                      )}{" "}
                    </ul>{" "}
                  </div>{" "}
                  <div className={`pt-2 text-[10px] ${currentTheme.colors.textMuted}`}>
                    {" "}
                    PV de la dernière Assemblée Générale:{" "}
                    <strong>
                      {currentEtab.coges.pvAssembleeGeneraleArchivé
                        ? "Archivé et Scellé WORM"
                        : "Non archivé"}
                    </strong>{" "}
                    (Élection: {currentEtab.coges.dateDerniereElectionAG}){" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 6: SÉCURITÉ & SANTÉ SCOLAIRE */}{" "}
        {activeTab === "SECURITE_SANTE" && (
          <div className="p-6 space-y-6">
            {" "}
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div>
                {" "}
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  {" "}
                  <Shield className="w-5 h-5 text-rose-600" /> Sécurité
                  Territoriale du Village / Quartier & Santé Scolaire{" "}
                </h3>{" "}
                <p className={`text-xs ${currentTheme.colors.textMuted}`}>
                  {" "}
                  Coordonnées d'urgence de la Brigade de Gendarmerie, Police
                  Nationale, Garde Nationale, Chef traditionnel et CSI de
                  proximité.{" "}
                </p>{" "}
              </div>{" "}
              <button
                onClick={() => setActiveModal("EDIT_SECURITE_SANTE")}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: currentTheme.colors.accentPrimary }}
              >
                {" "}
                <PhoneCall className="w-3.5 h-3.5" /> Mettre à Jour Coordonnées
                d'Urgence{" "}
              </button>{" "}
            </div>{" "}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {" "}
              {/* Sécurité Territoriale */}{" "}
              <div
                className="p-5 rounded-xl border space-y-4 text-xs"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div
                  className="flex items-center gap-2 border-b pb-2"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  {" "}
                  <Shield className="w-5 h-5 text-rose-600" />{" "}
                  <h4 className={`font-bold ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    Forces de Défense et de Sécurité (FDS) Territorialement
                    Compétentes{" "}
                  </h4>{" "}
                </div>{" "}
                <div className="space-y-3">
                  {" "}
                  <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-200">
                    {" "}
                    <span className="text-[10px] font-bold text-rose-700 uppercase block">
                      Unité de Référence 24/7
                    </span>{" "}
                    <strong className={`text-sm font-black ${currentTheme.colors.textPrimary}`}>
                      {currentEtab.servicesSecurite.unitePrincipale}
                    </strong>{" "}
                    <div className="mt-1 flex items-center justify-between text-xs">
                      {" "}
                      <span>
                        Commandant d'Unité:{" "}
                        <strong>
                          {currentEtab.servicesSecurite.commandantUnite}
                        </strong>
                      </span>{" "}
                    </div>{" "}
                    <div className="mt-2 pt-2 border-t border-rose-200 flex items-center justify-between">
                      {" "}
                      <span className="font-bold text-rose-700">
                        Ligne d'Urgence Immédiate:
                      </span>{" "}
                      <span className="font-mono text-sm font-black text-rose-700 bg-white px-2 py-0.5 rounded border border-rose-300">
                        {" "}
                        {currentEtab.servicesSecurite.telephoneUrgence247}{" "}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className={`space-y-1.5 ${currentTheme.colors.textSecondary}`}>
                    {" "}
                    <div>
                      Poste de Police / Garde Nationale:{" "}
                      <strong>
                        {
                          currentEtab.servicesSecurite
                            .postePoliceOuGardeNationale
                        }
                      </strong>
                    </div>{" "}
                    <div>
                      Distance du poste de sécurité:{" "}
                      <strong>
                        {currentEtab.servicesSecurite.distancePosteSecuriteKm}{" "}
                        km
                      </strong>
                    </div>{" "}
                    <div>
                      Fréquence des rondes scolaires:{" "}
                      <strong>
                        {currentEtab.servicesSecurite.frequenceRondes}
                      </strong>
                    </div>{" "}
                    <div
                      className="pt-2 border-t"
                      style={{ borderColor: currentTheme.colors.borderColorHex }}
                    >
                      {" "}
                      <span className={`${currentTheme.colors.textMuted} block text-[10px]`}>
                        Chef Traditionnel du Village / Quartier:
                      </span>{" "}
                      <strong>
                        {currentEtab.servicesSecurite.chefVillageOuQuartier.nom}
                      </strong>{" "}
                      (
                      {
                        currentEtab.servicesSecurite.chefVillageOuQuartier
                          .titreTraditionnel
                      }
                      ) - Tél:{" "}
                      {
                        currentEtab.servicesSecurite.chefVillageOuQuartier
                          .telephone
                      }{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <span className={`${currentTheme.colors.textMuted} block text-[10px]`}>
                        Protocole d'Alerte Crise / Inondations:
                      </span>{" "}
                      <p className={`text-[11px] ${currentTheme.colors.bgCardAlt} p-2 rounded`}>
                        {
                          currentEtab.servicesSecurite
                            .protocoleAlerteInondationOuCrise
                        }
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {/* Santé Scolaire */}{" "}
              <div
                className="p-5 rounded-xl border space-y-4 text-xs"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <div
                  className="flex items-center gap-2 border-b pb-2"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  {" "}
                  <Stethoscope className="w-5 h-5 text-blue-600" />{" "}
                  <h4 className={`font-bold ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    Dispositif de Santé Scolaire & Centre de Soins{" "}
                  </h4>{" "}
                </div>{" "}
                <div className="space-y-3">
                  {" "}
                  <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-200">
                    {" "}
                    <span className="text-[10px] font-bold text-blue-700 uppercase block">
                      Centre de Santé Référent
                    </span>{" "}
                    <strong className={`text-sm font-black ${currentTheme.colors.textPrimary}`}>
                      {currentEtab.santeScolaire.centreSanteNom}
                    </strong>{" "}
                    <div className="mt-1 text-xs">
                      {" "}
                      <span>
                        Structure:{" "}
                        <strong>
                          {currentEtab.santeScolaire.typeStructureSante}
                        </strong>{" "}
                        | Distance:{" "}
                        <strong>
                          {currentEtab.santeScolaire.distanceKm} km
                        </strong>
                      </span>{" "}
                    </div>{" "}
                    <div className="mt-2 pt-2 border-t border-blue-200 flex items-center justify-between">
                      {" "}
                      <span className="font-bold text-blue-700">
                        Médecin Référent:
                      </span>{" "}
                      <span className={`font-bold ${currentTheme.colors.textPrimary}`}>
                        {currentEtab.santeScolaire.medecinOuMajorReferent}
                      </span>{" "}
                    </div>{" "}
                    <div className="mt-1 flex items-center justify-between">
                      {" "}
                      <span className="font-bold text-blue-700">
                        Ligne Ambulance Urgence:
                      </span>{" "}
                      <span className="font-mono text-xs font-bold text-blue-800">
                        {" "}
                        {
                          currentEtab.santeScolaire.telephoneUrgenceAmbulance
                        }{" "}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className={`space-y-1.5 ${currentTheme.colors.textSecondary}`}>
                    {" "}
                    <div>
                      Trousses de premiers secours opérationnelles:{" "}
                      <strong>
                        {
                          currentEtab.santeScolaire
                            .troussesPremiersSecoursDisponibles
                        }{" "}
                        trousses dans l'établissement
                      </strong>
                    </div>{" "}
                    <div>
                      Visite médicale annuelle des élèves:{" "}
                      <strong
                        className={
                          currentEtab.santeScolaire
                            .visiteMedicaleAnnuelleRealisee
                            ? "text-emerald-600"
                            : "text-amber-600"
                        }
                      >
                        {" "}
                        {currentEtab.santeScolaire
                          .visiteMedicaleAnnuelleRealisee
                          ? "✅ Réalisée (100% des élèves examinés)"
                          : "⏳ Planifiée ce trimestre"}{" "}
                      </strong>
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 7: INNOVATIONS NUMÉRIQUES */}{" "}
        {activeTab === "INNOVATIONS" && (
          <div className="p-6 space-y-6">
            {" "}
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              {" "}
              <div>
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Sparkles
                    className="w-5 h-5"
                    style={{ color: currentTheme.colors.accentPrimary }}
                  />{" "}
                  <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary}`}>
                    {" "}
                    Innovations Technologiques & Pédagogiques Déployées{" "}
                  </h3>{" "}
                </div>{" "}
                <p className={`text-xs ${currentTheme.colors.textMuted}`}>
                  {" "}
                  Outils républicains novateurs pour l'établissement: carte
                  scolaire numérique avec QR Code, suivi biométrique hors-ligne,
                  bibliothèque numérique partagée.{" "}
                </p>{" "}
              </div>{" "}
              <button
                onClick={() => setActiveModal("ADD_INNOVATION")}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: currentTheme.colors.accentPrimary }}
              >
                {" "}
                <Sparkles className="w-3.5 h-3.5" /> + Proposer une
                Innovation{" "}
              </button>{" "}
            </div>{" "}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {" "}
              <div
                className={`p-4 rounded-xl border ${currentTheme.colors.bgCardAlt} space-y-2 text-xs`}
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <QrCode
                  className="w-6 h-6"
                  style={{ color: currentTheme.colors.accentPrimary }}
                />{" "}
                <h4 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                  Badge Élève QR Code Inaltérable
                </h4>{" "}
                <p className={`${currentTheme.colors.textMuted}`}>
                  {" "}
                  Génération instantanée de la carte d'élève sécurisée avec
                  signature cryptographique SHA-256 et lien direct vers le
                  dossier médical d'urgence.{" "}
                </p>{" "}
                <button
                  onClick={() => {
                    setToastMessage(
                      `Générateur de badges élèves activé pour l'ensemble des ${currentEtab.effectifsConsolides.eleves.total} élèves.`,
                    );
                    setTimeout(() => setToastMessage(null), 4000);
                  }}
                  className="mt-2 text-xs font-bold hover:underline flex items-center gap-1"
                  style={{ color: currentTheme.colors.accentPrimary }}
                >
                  {" "}
                  Imprimer les Badges QR Classe{" "}
                  <ChevronRight className="w-3.5 h-3.5" />{" "}
                </button>{" "}
              </div>{" "}
              <div
                className={`p-4 rounded-xl border ${currentTheme.colors.bgCardAlt} space-y-2 text-xs`}
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <Radio className="w-6 h-6 text-blue-600" />{" "}
                <h4 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                  Synchronisation Locale Mesh (Zones Blanches)
                </h4>{" "}
                <p className={`${currentTheme.colors.textMuted}`}>
                  {" "}
                  Fonctionnement 100% hors-ligne entre la tablette du directeur,
                  le smartphone de l'enseignant et synchronisation automatique
                  dès retour réseau.{" "}
                </p>{" "}
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded inline-block">
                  {" "}
                  Actif (Protocole SQLite WORM){" "}
                </span>{" "}
              </div>{" "}
              <div
                className={`p-4 rounded-xl border ${currentTheme.colors.bgCardAlt} space-y-2 text-xs`}
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                {" "}
                <BookOpen
                  className="w-6 h-6"
                  style={{
                    color: currentTheme.colors.accentSecondary || "#8F711C",
                  }}
                />{" "}
                <h4 className={`font-bold text-sm ${currentTheme.colors.textPrimary}`}>
                  Bibliothèque Numérique & Suivi des Manuels
                </h4>{" "}
                <p className={`${currentTheme.colors.textMuted}`}>
                  {" "}
                  Chaque enseignant attribue les manuels par scan de
                  code-barres. Notification automatique aux parents et
                  traçabilité zéro perte de livres.{" "}
                </p>{" "}
                <button
                  onClick={() => setActiveTab("LIVRES_PREP")}
                  className="mt-2 text-xs font-bold hover:underline flex items-center gap-1"
                  style={{ color: currentTheme.colors.accentPrimary }}
                >
                  {" "}
                  Accéder à la Gestion des Livres{" "}
                  <ChevronRight className="w-3.5 h-3.5" />{" "}
                </button>{" "}
              </div>{" "}
            </div>{" "}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 8: TABLEAU DE BORD ANALYTIQUE RECHARTS */}{" "}
        {activeTab === "ANALYTICS" && (
          <div className="p-6">
            {" "}
            <EtablissementsAnalyticsDashboard
              etablissements={etablissements}
              onSelectEtablissement={(id) => {
                setSelectedEtabId(id);
                setActiveTab("FICHE_GENERALE");
              }}
            />{" "}
          </div>
        )}{" "}
        {/* CONTENU ONGLET 9: TABLEAU PRÉDICTIF IA (5 ANS SALLES & RECRUTEMENT) */}{" "}
        {activeTab === "PREDICTIF_IA" && (
          <div className="p-6">
            <PredictiveDemographicDashboard />
          </div>
        )}{" "}
      </div>{" "}
      {/* MODAL 1: ATTRIBUTION D'UN LIVRE À UN ÉLÈVE */}{" "}
      {showAddLivreModal && currentClasse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          {" "}
          <div className={`w-full max-w-lg rounded-2xl border ${currentTheme.colors.border} bg-white p-6 space-y-4 shadow-2xl relative`}>
            {" "}
            <div className={`flex items-center justify-between border-b ${currentTheme.colors.border} pb-3`}>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <BookOpen className="w-5 h-5 text-emerald-600" />{" "}
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary}`}>
                  {" "}
                  Attribuer un Manuel Scolaire à un Élève{" "}
                </h3>{" "}
              </div>{" "}
              <button
                onClick={() => setShowAddLivreModal(false)}
                className={`p-1 rounded-lg hover:${currentTheme.colors.bgCardAlt} `}
              >
                {" "}
                <X className={`w-5 h-5 ${currentTheme.colors.textMuted}`} />{" "}
              </button>{" "}
            </div>{" "}
            <form onSubmit={handleAssignLivre} className="space-y-4 text-xs">
              {" "}
              <div>
                {" "}
                <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                  Sélectionner l'Élève Bénéficiaire (*)
                </label>{" "}
                <select
                  required
                  value={livreForm.eleveId}
                  onChange={(e) =>
                    setLivreForm({ ...livreForm, eleveId: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                >
                  {" "}
                  <option value="">
                    -- Choisir un élève de la classe ({currentClasse.nom}) --
                  </option>{" "}
                  {currentClasse.eleves.map((el) => (
                    <option key={el.id} value={el.id}>
                      {" "}
                      {el.nom} {el.prenom} (INE: {el.ine}){" "}
                    </option>
                  ))}{" "}
                </select>{" "}
              </div>{" "}
              <div>
                {" "}
                <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                  Titre du Livre / Manuel (*)
                </label>{" "}
                <input
                  type="text"
                  required
                  value={livreForm.titreLivre}
                  onChange={(e) =>
                    setLivreForm({ ...livreForm, titreLivre: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                />{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <div>
                  {" "}
                  <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                    Discipline / Matière (*)
                  </label>{" "}
                  <input
                    type="text"
                    required
                    value={livreForm.matiere}
                    onChange={(e) =>
                      setLivreForm({ ...livreForm, matiere: e.target.value })
                    }
                    className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                  />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                    Code Inventaire Unique (*)
                  </label>{" "}
                  <input
                    type="text"
                    required
                    value={livreForm.codeInventaire}
                    onChange={(e) =>
                      setLivreForm({
                        ...livreForm,
                        codeInventaire: e.target.value,
                      })
                    }
                    className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono`}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <div>
                  {" "}
                  <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                    Enseignant Responsable (*)
                  </label>{" "}
                  <select
                    value={livreForm.enseignantMatricule}
                    onChange={(e) => {
                      const ens = currentClasse.enseignants.find(
                        (en) => en.matricule === e.target.value,
                      );
                      setLivreForm({
                        ...livreForm,
                        enseignantMatricule: e.target.value,
                        enseignantNom: ens ? `${ens.prenom} ${ens.nom}` : "",
                      });
                    }}
                    className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                  >
                    {" "}
                    {currentClasse.enseignants.map((en) => (
                      <option key={en.matricule} value={en.matricule}>
                        {en.prenom} {en.nom}
                      </option>
                    ))}{" "}
                  </select>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                    État du Livre
                  </label>{" "}
                  <select
                    value={livreForm.etatLivre}
                    onChange={(e: any) =>
                      setLivreForm({ ...livreForm, etatLivre: e.target.value })
                    }
                    className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                  >
                    {" "}
                    <option value="NEUF">Neuf</option>{" "}
                    <option value="BON_ETAT">Bon état</option>{" "}
                    <option value="USAGE">Usagé</option>{" "}
                    <option value="A_RENOUVELER">À renouveler</option>{" "}
                  </select>{" "}
                </div>{" "}
              </div>{" "}
              <div className={`flex justify-end gap-2 pt-4 border-t ${currentTheme.colors.border}`}>
                {" "}
                <button
                  type="button"
                  onClick={() => setShowAddLivreModal(false)}
                  className={`px-4 py-2 rounded-xl border ${currentTheme.colors.border} ${currentTheme.colors.textSecondary} hover:${currentTheme.colors.bgCardAlt} `}
                >
                  {" "}
                  Annuler{" "}
                </button>{" "}
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs"
                >
                  {" "}
                  Valider l'Attribution du Manuel{" "}
                </button>{" "}
              </div>{" "}
            </form>{" "}
          </div>{" "}
        </div>
      )}{" "}
      {/* MODAL 2: NOUVELLE FICHE DE PRÉPARATION PÉDAGOGIQUE */}{" "}
      {showPrepModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          {" "}
          <div className={`w-full max-w-xl rounded-2xl border ${currentTheme.colors.border} bg-white p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto`}>
            {" "}
            <div className={`flex items-center justify-between border-b ${currentTheme.colors.border} pb-3`}>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <FileText className="w-5 h-5 text-amber-600" />{" "}
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary}`}>
                  {" "}
                  Ajouter une Fiche au Cahier de Préparation{" "}
                </h3>{" "}
              </div>{" "}
              <button
                onClick={() => setShowPrepModal(false)}
                className={`p-1 rounded-lg hover:${currentTheme.colors.bgCardAlt} `}
              >
                {" "}
                <X className={`w-5 h-5 ${currentTheme.colors.textMuted}`} />{" "}
              </button>{" "}
            </div>{" "}
            <form onSubmit={handleAddPrep} className="space-y-4 text-xs">
              {" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <div>
                  {" "}
                  <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                    Matière / Discipline (*)
                  </label>{" "}
                  <input
                    type="text"
                    required
                    value={prepForm.matiere}
                    onChange={(e) =>
                      setPrepForm({ ...prepForm, matiere: e.target.value })
                    }
                    className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                  />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                    Durée (Minutes) (*)
                  </label>{" "}
                  <input
                    type="number"
                    required
                    value={prepForm.dureeMinutes}
                    onChange={(e) =>
                      setPrepForm({
                        ...prepForm,
                        dureeMinutes: parseInt(e.target.value) || 45,
                      })
                    }
                    className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                  Titre de la Leçon (*)
                </label>{" "}
                <input
                  type="text"
                  required
                  value={prepForm.titreLecon}
                  onChange={(e) =>
                    setPrepForm({ ...prepForm, titreLecon: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                  Objectifs Opérationnels (*)
                </label>{" "}
                <textarea
                  rows={2}
                  required
                  value={prepForm.objectifs}
                  onChange={(e) =>
                    setPrepForm({ ...prepForm, objectifs: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                  Matériel Didactique Nécessaire (*)
                </label>{" "}
                <input
                  type="text"
                  required
                  value={prepForm.materiel}
                  onChange={(e) =>
                    setPrepForm({ ...prepForm, materiel: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                  Déroulement Didactique des Phases (*)
                </label>{" "}
                <textarea
                  rows={3}
                  required
                  value={prepForm.deroulement}
                  onChange={(e) =>
                    setPrepForm({ ...prepForm, deroulement: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <label className={`block ${currentTheme.colors.textMuted} font-semibold mb-1`}>
                  Évaluation Formative (*)
                </label>{" "}
                <input
                  type="text"
                  required
                  value={prepForm.evaluation}
                  onChange={(e) =>
                    setPrepForm({ ...prepForm, evaluation: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${currentTheme.colors.border} bg-white ${currentTheme.colors.textPrimary} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />{" "}
              </div>{" "}
              <div className={`flex justify-end gap-2 pt-4 border-t ${currentTheme.colors.border}`}>
                {" "}
                <button
                  type="button"
                  onClick={() => setShowPrepModal(false)}
                  className={`px-4 py-2 rounded-xl border ${currentTheme.colors.border} ${currentTheme.colors.textSecondary} hover:${currentTheme.colors.bgCardAlt} `}
                >
                  {" "}
                  Annuler{" "}
                </button>{" "}
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-xs"
                >
                  {" "}
                  Enregistrer la Fiche{" "}
                </button>{" "}
              </div>{" "}
            </form>{" "}
          </div>{" "}
        </div>
      )}{" "}
      {/* MODALES INTERACTIVES DU MODULE ÉTABLISSEMENTS */}{" "}
      {/* 1. Modal Nouvel Établissement */}{" "}
      <ModalEtablissement
        isOpen={activeModal === "ADD_ETABLISSEMENT"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleAddEtablissement}
        theme={currentTheme}
      />{" "}
      {/* 2. Modal Modifier Établissement */}{" "}
      <ModalEtablissement
        isOpen={activeModal === "EDIT_ETABLISSEMENT"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleEditEtablissement}
        initialData={currentEtab}
        theme={currentTheme}
      />{" "}
      {/* 3. Modal Nouvelle Classe */}{" "}
      <ModalClasse
        isOpen={activeModal === "ADD_CLASSE"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleAddClasse}
        theme={currentTheme}
      />{" "}
      {/* 4. Modal Inscription Élève */}{" "}
      <ModalEleve
        isOpen={activeModal === "ADD_ELEVE"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleAddEleve}
        classeNom={currentClasse ? currentClasse.nom : "Classe"}
        theme={currentTheme}
      />{" "}
      {/* 5. Modal Affectation Enseignant */}{" "}
      <ModalEnseignant
        isOpen={activeModal === "ADD_ENSEIGNANT"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleAddEnseignant}
        theme={currentTheme}
      />{" "}
      {/* 6. Modal Ajout Équipement */}{" "}
      <ModalEquipement
        isOpen={activeModal === "ADD_EQUIPEMENT"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleAddEquipement}
        theme={currentTheme}
      />{" "}
      {/* 7. Modal Enregistrement Inspection */}{" "}
      <ModalInspection
        isOpen={activeModal === "ADD_INSPECTION"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleAddInspection}
        theme={currentTheme}
      />{" "}
      {/* 8. Modal Inscription Staff */}{" "}
      <ModalStaff
        isOpen={activeModal === "ADD_STAFF"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleAddStaff}
        theme={currentTheme}
      />{" "}
      {/* 9. Modal Bureau COGES */}{" "}
      {currentEtab && (
        <ModalCoges
          isOpen={activeModal === "EDIT_COGES"}
          onClose={() => setActiveModal("NONE")}
          onSave={handleEditCoges}
          currentCoges={currentEtab.coges}
          theme={currentTheme}
        />
      )}{" "}
      {/* 10. Modal Contacts Sécurité & Santé */}{" "}
      {currentEtab && (
        <ModalSecuriteSante
          isOpen={activeModal === "EDIT_SECURITE_SANTE"}
          onClose={() => setActiveModal("NONE")}
          onSave={handleEditSecuriteSante}
          currentSecurite={currentEtab.servicesSecurite}
          currentSante={currentEtab.santeScolaire}
          theme={currentTheme}
        />
      )}{" "}
      {/* 11. Modal Innovation */}{" "}
      <ModalInnovation
        isOpen={activeModal === "ADD_INNOVATION"}
        onClose={() => setActiveModal("NONE")}
        onSave={handleAddInnovation}
        theme={currentTheme}
      />{" "}
    </div>
  );
};
