import React, { useState, useMemo, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  MapPin, 
  ChevronRight, 
  ChevronDown, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  FileText, 
  ShieldCheck, 
  Download, 
  Search, 
  Filter, 
  Layers, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Network, 
  Compass, 
  FileCheck2, 
  BookOpen, 
  UserCheck, 
  AlertOctagon, 
  Database, 
  Sparkles, 
  Eye, 
  RefreshCw,
  FolderTree,
  Building,
  Home,
  Tent,
  GraduationCap,
  CheckSquare,
  XCircle,
  Boxes,
  Truck,
  Briefcase
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { useSahelianTheme } from '../../context/ThemeContext';
import { DocumentExportService } from '../../services/documentExport';
import { MEN_ORGANIGRAMME_22_NIVEAUX } from '../../data/organigrammeData';
import { getHierarchicalLink, getHierarchicalSuperiors, getHierarchicalSubordinates } from '../../data/hierarchyLinks';
import { ValidationService, DemandeValidationItem, ModuleSourceValidation } from '../../services/validationService';
import { ActorModulesAndFormsView } from './ActorModulesAndFormsView';
import { ActorHierarchyChainView } from './ActorHierarchyChainView';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleWorkspaceActeurProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  activeSubModule?: string;
}

// Modèle d'instruction hiérarchique reçue d'un supérieur
export interface InstructionSuperieure {
  id: string;
  reference: string;
  emetteurTitre: string;
  emetteurNom: string;
  typeHierarchie: 'ADMINISTRATIF_DIRECT' | 'TECHNIQUE_DIRECT';
  baseLegale: string;
  dateEmission: string;
  delaiConformite: string;
  priorite: 'URGENTE_CRITIQUE' | 'HAUTE' | 'NORMALE';
  objet: string;
  contenuDirective: string;
  statut: 'NOUVELLE' | 'EN_COURS' | 'EXECUTEE_CONFORME' | 'RAPPORT_TRANSMIS';
  actionsAttendues: string[];
}

// Modèle de remontée terrain émise par un subordonné
export interface RemonteeSubordonne {
  id: string;
  reference: string;
  subordonneNom: string;
  subordonneRole: string;
  structureNom: string;
  niveauHierarchique: number;
  region: string;
  departement: string;
  commune: string;
  village: string;
  hameau?: string;
  typeRemontee: 'RAPPORT_EFFECTIFS' | 'ALERTE_CRISE' | 'PV_CONSEIL' | 'DEMANDE_DOTATION' | 'PRESENCE_STAFF';
  titre: string;
  resume: string;
  donneesChiffrees: Record<string, string | number>;
  dateTransmission: string;
  statut: 'A_VISER' | 'VISE_AVIS_FAVORABLE' | 'TRANSMIS_HIERARCHIE' | 'CLOTURE';
  reponseChef?: string;
}

// Données territoriales consolidées jusqu'au Hameau
export interface TerritoireHameau {
  id: string;
  nomHameau: string;
  villageRattachement: string;
  commune: string;
  departement: string;
  region: string;
  populationEstimee: number;
  enfantsAgeScolaire: number;
  enfantsInscrits: number;
  tauxScolarisationLocal: number;
  ecoleRattachement: string;
  distanceEcoleKm: number;
  etatAccesWASH: 'POTABLE_CONFORME' | 'PUITS_PASTORAL' | 'SANS_ACCES';
  cantineActive: boolean;
  donneesIndexeesTotal: number;
}

// 32 050 000 DONNÉES NATIONALES CONSOLIDÉES DANS LE SIGEA
export const METRIQUES_32M_DONNEES = {
  totalGlobal: 32050000,
  repartitionFonctionnelle: [
    { categorie: 'Dossiers Individuels Élèves & Biométrie Unique', volume: 4360000, description: 'Fiches élèves MDM, biométrie, tuteurs, actes de naissance' },
    { categorie: 'Évaluations, Examens & Livrets Pédagogiques', volume: 8720000, description: 'Notes CEP, BEPC, BAC, évaluations trimestrielles continues' },
    { categorie: 'Registres d\'État Civil & Filiations Locales', volume: 7450000, description: 'Recensements communaux, villages et hameaux nomades' },
    { categorie: 'Traçabilité Logistique, Manuels & Cantines', volume: 3840000, description: 'Stocks, bordereaux BL, kits scolaires, rations alimentaires' },
    { categorie: 'Présence Quotidienne, Staffing & Postes (Art. 1.8)', volume: 2920000, description: 'Feuilles d\'émargement, congés, mutations des 78 540 enseignants' },
    { categorie: 'Infrastructures, Bâtiments & WASH jusqu\'au Hameau', volume: 4760000, description: 'Relevés géospatiaux GPS, état des paillotes, forages' }
  ],
  maillageTerritorial: {
    regions: 8,
    departements: 67,
    communes: 266,
    villagesAdministratifs: 12500,
    hameauxEtCampements: 38450
  }
};

// Échantillon représentatif de Hameaux et localités du Niger
const HAMEAUX_NIGER_DATA: TerritoireHameau[] = [
  {
    id: 'HAM-MAR-001',
    nomHameau: 'Hameau Dan Kouloulou',
    villageRattachement: 'Village de Gabi Centre',
    commune: 'Gabi',
    departement: 'Madarounfa',
    region: 'Maradi',
    populationEstimee: 1450,
    enfantsAgeScolaire: 280,
    enfantsInscrits: 245,
    tauxScolarisationLocal: 87.5,
    ecoleRattachement: 'École Primaire Gabi 1',
    distanceEcoleKm: 2.1,
    etatAccesWASH: 'POTABLE_CONFORME',
    cantineActive: true,
    donneesIndexeesTotal: 18450
  },
  {
    id: 'HAM-MAR-002',
    nomHameau: 'Campement Nomade El-Mejboub',
    villageRattachement: 'Tribu Nomade Kel Gress',
    commune: 'Dakoro',
    departement: 'Dakoro',
    region: 'Maradi',
    populationEstimee: 980,
    enfantsAgeScolaire: 190,
    enfantsInscrits: 142,
    tauxScolarisationLocal: 74.7,
    ecoleRattachement: 'École Délocalisée Pastorale Dakoro',
    distanceEcoleKm: 4.5,
    etatAccesWASH: 'PUITS_PASTORAL',
    cantineActive: true,
    donneesIndexeesTotal: 12340
  },
  {
    id: 'HAM-TIL-001',
    nomHameau: 'Hameau Tondibia Fleuve',
    villageRattachement: 'Village de Tondibia',
    commune: 'Kollo',
    departement: 'Kollo',
    region: 'Tillabéri',
    populationEstimee: 1850,
    enfantsAgeScolaire: 320,
    enfantsInscrits: 288,
    tauxScolarisationLocal: 90.0,
    ecoleRattachement: 'École Primaire Tondibia 2',
    distanceEcoleKm: 1.2,
    etatAccesWASH: 'POTABLE_CONFORME',
    cantineActive: true,
    donneesIndexeesTotal: 24800
  },
  {
    id: 'HAM-TIL-002',
    nomHameau: 'Campement Peulh de Banibangou',
    villageRattachement: 'Banibangou Centre',
    commune: 'Banibangou',
    departement: 'Banibangou',
    region: 'Tillabéri',
    populationEstimee: 1200,
    enfantsAgeScolaire: 240,
    enfantsInscrits: 168,
    tauxScolarisationLocal: 70.0,
    ecoleRattachement: 'Espace d\'Urgence ESU Banibangou',
    distanceEcoleKm: 3.8,
    etatAccesWASH: 'SANS_ACCES',
    cantineActive: true,
    donneesIndexeesTotal: 15920
  },
  {
    id: 'HAM-ZIN-001',
    nomHameau: 'Hameau Guidan Bado',
    villageRattachement: 'Village de Dogo',
    commune: 'Mirriah',
    departement: 'Mirriah',
    region: 'Zinder',
    populationEstimee: 2100,
    enfantsAgeScolaire: 410,
    enfantsInscrits: 365,
    tauxScolarisationLocal: 89.0,
    ecoleRattachement: 'École Primaire Dogo Centre',
    distanceEcoleKm: 1.8,
    etatAccesWASH: 'POTABLE_CONFORME',
    cantineActive: true,
    donneesIndexeesTotal: 31200
  },
  {
    id: 'HAM-DIF-001',
    nomHameau: 'Campement Déplacé de Bosso Est',
    villageRattachement: 'Bosso Rural',
    commune: 'Bosso',
    departement: 'Bosso',
    region: 'Diffa',
    populationEstimee: 3400,
    enfantsAgeScolaire: 680,
    enfantsInscrits: 540,
    tauxScolarisationLocal: 79.4,
    ecoleRattachement: 'Centre Éducatif d\'Urgence Bosso',
    distanceEcoleKm: 0.8,
    etatAccesWASH: 'PUITS_PASTORAL',
    cantineActive: true,
    donneesIndexeesTotal: 44800
  },
  {
    id: 'HAM-NIA-001',
    nomHameau: 'Quartier Périurbain Saga Gourma',
    villageRattachement: 'Saga Rural',
    commune: 'Niamey 4',
    departement: 'Niamey 4',
    region: 'Niamey',
    populationEstimee: 4800,
    enfantsAgeScolaire: 820,
    enfantsInscrits: 790,
    tauxScolarisationLocal: 96.3,
    ecoleRattachement: 'École Primaire Saga 1',
    distanceEcoleKm: 0.5,
    etatAccesWASH: 'POTABLE_CONFORME',
    cantineActive: false,
    donneesIndexeesTotal: 62500
  }
];

export const ModuleWorkspaceActeur: React.FC<ModuleWorkspaceActeurProps> = ({ 
  currentUser,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal,
  activeSubModule
}) => {
  const { currentTheme } = useSahelianTheme();
  const [activeTab, setActiveTab] = useState<'VUE_GENERALE' | 'MES_MODULES' | 'CHAINE_HIERARCHIQUE' | 'VALIDATIONS_HIERARCHIQUES' | 'SUPERIEURS' | 'SUBORDONNES' | 'TERRITOIRE_HAMEAUX' | 'NOUVELLE_DIRECTIVE'>('VUE_GENERALE');

  // Synchronisation avec les sous-menus de la barre latérale
  useEffect(() => {
    if (activeSubModule === 'ws_decisions' || activeSubModule === 'ws_visas') {
      setActiveTab('VALIDATIONS_HIERARCHIQUES');
    } else if (activeSubModule === 'ws_hierarchy') {
      setActiveTab('CHAINE_HIERARCHIQUE');
    } else if (activeSubModule === 'ws_territory') {
      setActiveTab('TERRITOIRE_HAMEAUX');
    }
  }, [activeSubModule]);

  // Détermination dynamique des supérieurs selon le profil connecté
  const currentLink = useMemo(() => getHierarchicalLink(currentUser.niveau), [currentUser.niveau]);
  const superiorsData = useMemo(() => getHierarchicalSuperiors(currentUser.niveau), [currentUser.niveau]);
  const subordinatesData = useMemo(() => getHierarchicalSubordinates(currentUser.niveau), [currentUser.niveau]);

  const hierarchieDirecte = useMemo(() => {
    return {
      superieurAdmin: {
        titre: superiorsData.admin ? `${superiorsData.admin.titreCourt} (${superiorsData.admin.code})` : currentLink.superieurAdminTitre,
        nom: currentLink.superieurAdminNom,
        structure: superiorsData.admin ? superiorsData.admin.titreOfficiel : 'Présidence / Primature',
        baseLegale: currentLink.baseLegale
      },
      superieurTechnique: {
        titre: currentLink.superieurTechniqueTitre,
        nom: currentLink.superieurTechniqueNom,
        structure: 'Tutelle Sectorielle',
        baseLegale: currentLink.baseLegale
      },
      perimetreSubordonnes: currentLink.perimetreTerritorial,
      circuitEscalade: currentLink.circuitEscalade,
      modulesHabilites: currentLink.modulesHabilites,
      subordonnesDirects: subordinatesData,
      totalSousCouverture: {
        dren: currentUser.niveau <= 2 ? 8 : 1,
        dden: currentUser.niveau <= 8 ? 67 : (currentUser.niveau === 9 ? 8 : 1),
        etab: currentUser.niveau <= 2 ? 22180 : (currentUser.niveau <= 9 ? 3850 : (currentUser.niveau <= 13 ? 94 : 1)),
        staff: currentUser.niveau <= 2 ? 92430 : (currentUser.niveau <= 9 ? 14200 : (currentUser.niveau <= 13 ? 480 : 16)),
        eleves: currentUser.niveau <= 2 ? 4360000 : (currentUser.niveau <= 9 ? 680000 : (currentUser.niveau <= 13 ? 24500 : 482))
      }
    };
  }, [currentUser, currentLink, superiorsData, subordinatesData]);
  
  // États de validation hiérarchique centralisée
  const [allValidations, setAllValidations] = useState<DemandeValidationItem[]>(ValidationService.getAllDemandes());
  const [selectedValidationModule, setSelectedValidationModule] = useState<string>('TOUS');
  const [selectedValidationUrgence, setSelectedValidationUrgence] = useState<string>('TOUTES');
  const [selectedValidationScope, setSelectedValidationScope] = useState<'MES_VALIDATIONS' | 'TOUTES'>('MES_VALIDATIONS');
  
  // Modals de validation et de rejet
  const [approvingItem, setApprovingItem] = useState<DemandeValidationItem | null>(null);
  const [approvalComment, setApprovalComment] = useState('Vu et visé avec avis favorable conforme au cadre légal');
  const [qtyAmendInput, setQtyAmendInput] = useState<number | undefined>(undefined);
  
  const [rejectingItem, setRejectingItem] = useState<DemandeValidationItem | null>(null);
  const [rejectionMotifInput, setRejectionMotifInput] = useState('');

  // Synchronisation en temps réel avec le ValidationService
  useEffect(() => {
    const unsub = ValidationService.subscribe((list) => {
      setAllValidations(list);
    });
    return () => unsub();
  }, []);

  // Demandes en attente spécifiquement pour l'acteur connecté
  const pendingForCurrentUser = useMemo(() => {
    return ValidationService.getPendingForUser(currentUser);
  }, [allValidations, currentUser]);

  // États de recherche et sélection
  const [searchSubordonne, setSearchSubordonne] = useState('');
  const [selectedDepartementFilter, setSelectedDepartementFilter] = useState('TOUS');
  const [selectedHameauFilter, setSelectedHameauFilter] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  // Formulaire nouvelle directive vers les subordonnés
  const [directiveForm, setDirectiveForm] = useState({
    destinatairesNiveau: 'SUBORDONNES_REGION',
    objet: '',
    delaiConformite: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priorite: 'HAUTE' as 'URGENTE_CRITIQUE' | 'HAUTE' | 'NORMALE',
    contenu: '',
    baseLegale: 'Décret N° 2021-349/PRN & Arrêté N° 0117/MEN'
  });

  // Instructions reçues de la hiérarchie supérieure
  const [instructionsSuperieures, setInstructionsSuperieures] = useState<InstructionSuperieure[]>([
    {
      id: 'INST-SG-2026-042',
      reference: 'SG/MEN/DIR/2026/042',
      emetteurTitre: hierarchieDirecte.superieurAdmin.titre,
      emetteurNom: hierarchieDirecte.superieurAdmin.nom,
      typeHierarchie: 'ADMINISTRATIF_DIRECT',
      baseLegale: 'Décret N° 2021-349/PRN & Titre I.8',
      dateEmission: '2026-09-21',
      delaiConformite: '2026-09-30',
      priorite: 'URGENTE_CRITIQUE',
      objet: 'Finalisation impérative de la déclaration exhaustive du staffing de rentrée scolaire (Règle 1.8)',
      contenuDirective: 'Vous êtes instruit de veiller à ce que chaque établissement, école primaire, collège et lycée de votre juridiction transmette sa feuille de postage validée. Aucun établissement sans liste minimale de personnel certifiée ne sera toléré au titre de l\'article 1.8 du CCT.',
      statut: 'EN_COURS',
      actionsAttendues: ['Contrôler les 8 départements', 'Consigner les manquants au journal WORM', 'Transmettre le rapport consolidé']
    },
    {
      id: 'INST-DRFM-2026-018',
      reference: 'DRFM/MEN/LOG/2026/018',
      emetteurTitre: hierarchieDirecte.superieurTechnique.titre,
      emetteurNom: hierarchieDirecte.superieurTechnique.nom,
      typeHierarchie: 'TECHNIQUE_DIRECT',
      baseLegale: 'Arrêté N° 0116/MEN Titre V.6',
      dateEmission: '2026-09-23',
      delaiConformite: '2026-10-05',
      priorite: 'HAUTE',
      objet: 'Pointage contradictoire des livraisons de manuels et tables-bancs en magasins régionaux',
      contenuDirective: 'Effectuer l\'inventaire contradictoire physique des dotations acheminées par le convoi logistique MEN. Valider chaque bordereau de livraison (BL) avec signature et QR Code de réception d\'établissement.',
      statut: 'NOUVELLE',
      actionsAttendues: ['Vérifier stocks en seuil critique', 'Déclencher les réapprovisionnements automatiques d\'urgence']
    }
  ]);

  // Remontées d'informations envoyées par les subordonnés
  const [remonteesSubordonnes, setRemonteesSubordonnes] = useState<RemonteeSubordonne[]>([
    {
      id: 'REM-DDEN-001',
      reference: 'DDEN-MAD-RAP-2026-09',
      subordonneNom: 'M. Ousseini Dan Baki',
      subordonneRole: 'Directeur Départemental DDEN Madarounfa',
      structureNom: 'DDEN Madarounfa (Région Maradi)',
      niveauHierarchique: 12,
      region: 'Maradi',
      departement: 'Madarounfa',
      commune: 'Gabi',
      village: 'Village de Gabi',
      hameau: 'Hameau Dan Kouloulou',
      typeRemontee: 'RAPPORT_EFFECTIFS',
      titre: 'Consolidation des effectifs élèves au Hameau Dan Kouloulou et rentrée primaire',
      resume: 'Effectifs déclarés conformes à 100% dans le SIGEA : 245 élèves inscrits dont 128 filles. Aucune déperdition constatée.',
      donneesChiffrees: { 'Élèves Inscrits': 245, 'Filles': 128, 'Taux Scolarisation': '87.5%', 'Salles en Dur': 4 },
      dateTransmission: '2026-09-24',
      statut: 'A_VISER'
    },
    {
      id: 'REM-ICEP-002',
      reference: 'ICEP-DAK-ALT-2026-03',
      subordonneNom: 'Mme Zeinabou Garba',
      subordonneRole: 'Inspectrice ICEP Dakoro',
      structureNom: 'Circonscription Pédagogique Dakoro',
      niveauHierarchique: 13,
      region: 'Maradi',
      departement: 'Dakoro',
      commune: 'Dakoro',
      village: 'Tribu Nomade Kel Gress',
      hameau: 'Campement Nomade El-Mejboub',
      typeRemontee: 'DEMANDE_DOTATION',
      titre: 'Demande urgente de 40 tables-bancs métalliques et 150 kits élèves pour école délocalisée',
      resume: 'Augmentation des familles nomades sédentarisées autour du puits pastoral. Nécessité d\'un approvisionnement prioritaire.',
      donneesChiffrees: { 'Enfants scolarisables': 190, 'Déficit tables': 40, 'Kits requis': 150 },
      dateTransmission: '2026-09-25',
      statut: 'A_VISER'
    },
    {
      id: 'REM-DDEN-003',
      reference: 'DDEN-KOL-STAFF-2026-01',
      subordonneNom: 'M. Harouna Kaka',
      subordonneRole: 'Directeur Départemental DDEN Kollo',
      structureNom: 'DDEN Kollo (Région Tillabéri)',
      niveauHierarchique: 12,
      region: 'Tillabéri',
      departement: 'Kollo',
      commune: 'Kollo',
      village: 'Tondibia',
      hameau: 'Hameau Tondibia Fleuve',
      typeRemontee: 'PRESENCE_STAFF',
      titre: 'Déclaration mensuelle de présence des enseignants - Règle 1.8 CCT',
      resume: '100% des maîtres en poste dans les 14 écoles du secteur fluvial. 2 remplacements de maternité effectués sans rupture.',
      donneesChiffrees: { 'Enseignants en poste': 42, 'Remplaçants': 2, 'Assiduité': '98.8%' },
      dateTransmission: '2026-09-25',
      statut: 'VISE_AVIS_FAVORABLE',
      reponseChef: 'Vu et approuvé. Mention de félicitations pour la tenue rigoureuse des registres d\'émargement.'
    }
  ]);

  // Filtrage des remontées de subordonnés
  const filteredRemontees = remonteesSubordonnes.filter(r => {
    const matchesSearch = r.titre.toLowerCase().includes(searchSubordonne.toLowerCase()) ||
                          r.subordonneNom.toLowerCase().includes(searchSubordonne.toLowerCase()) ||
                          r.departement.toLowerCase().includes(searchSubordonne.toLowerCase()) ||
                          (r.hameau && r.hameau.toLowerCase().includes(searchSubordonne.toLowerCase()));
    const matchesDep = selectedDepartementFilter === 'TOUS' || r.departement === selectedDepartementFilter;
    return matchesSearch && matchesDep;
  });

  // Filtrage des Hameaux du territoire sous couverture
  const filteredHameaux = HAMEAUX_NIGER_DATA.filter(h => {
    const matchesSearch = h.nomHameau.toLowerCase().includes(selectedHameauFilter.toLowerCase()) ||
                          h.villageRattachement.toLowerCase().includes(selectedHameauFilter.toLowerCase()) ||
                          h.commune.toLowerCase().includes(selectedHameauFilter.toLowerCase()) ||
                          h.departement.toLowerCase().includes(selectedHameauFilter.toLowerCase());
    return matchesSearch;
  });

  // Action d'arbitrage du Chef sur une remontée
  const handleArbitrerRemontee = async (remonteeId: string, statut: RemonteeSubordonne['statut']) => {
    const updated = remonteesSubordonnes.map(r => {
      if (r.id === remonteeId) {
        return {
          ...r,
          statut,
          reponseChef: `Visé par ${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle}) le ${new Date().toLocaleDateString('fr-FR')}`
        };
      }
      return r;
    });

    setRemonteesSubordonnes(updated);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `ARBITRAGE_REMONTEE_SUBORDONNE_${statut}`,
      entite: 'REMONTEE_HIERARCHIQUE_TERRITORIALE',
      entiteId: remonteeId,
      baseLegaleConcernee: 'Arrêté N° 0117/MEN / Titre I.8',
      statut: 'SUCCES'
    });

    setNotification(`Remontée territoriale visée avec succès (${statut}). Transmission scellée au journal WORM.`);
    setTimeout(() => setNotification(null), 4500);
  };

  // Action d'accusé de réception d'une instruction supérieure
  const handleAccuserReceptionInstruction = async (instructionId: string) => {
    const updated = instructionsSuperieures.map(inst => {
      if (inst.id === instructionId) {
        return {
          ...inst,
          statut: 'EXECUTEE_CONFORME' as const
        };
      }
      return inst;
    });

    setInstructionsSuperieures(updated);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ACCUSE_RECEPTION_DIRECTIVE_SUPERIEURE',
      entite: 'INSTRUCTION_HIERARCHIQUE',
      entiteId: instructionId,
      baseLegaleConcernee: 'Décret N° 2021-349/PRN',
      statut: 'SUCCES'
    });

    setNotification(`Accusé d'exécution formelle scellé et transmis à votre supérieur hiérarchique direct.`);
    setTimeout(() => setNotification(null), 4500);
  };

  // Émission d'une nouvelle directive vers ses subordonnés
  const handleEnvoyerDirective = async (e: React.FormEvent) => {
    e.preventDefault();
    const generatedRef = `DIR-${currentUser.role.slice(5, 9)}-2026-${Date.now().toString().slice(-4)}`;

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DIFFUSION_DIRECTIVE_SUBORDONNES_REGION',
      entite: 'DIRECTIVE_HIERARCHIQUE_CHEF',
      entiteId: generatedRef,
      baseLegaleConcernee: directiveForm.baseLegale,
      donneesApres: JSON.stringify(directiveForm),
      statut: 'SUCCES'
    });

    setNotification(`Directive officielle ${generatedRef} diffusée avec succès à l'ensemble des subordonnés de votre périmètre territorial.`);
    setDirectiveForm({
      destinatairesNiveau: 'SUBORDONNES_REGION',
      objet: '',
      delaiConformite: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priorite: 'HAUTE',
      contenu: '',
      baseLegale: 'Décret N° 2021-349/PRN & Arrêté N° 0117/MEN'
    });
    setActiveTab('SUBORDONNES');
    setTimeout(() => setNotification(null), 5000);
  };

  // Export PDF du Rapport de Commandement
  const handleExportRapportCommandement = () => {
    DocumentExportService.exportToPdf({
      title: `Rapport Officiel de Commandement et Déconcentration Éducative`,
      subtitle: `RÉPUBLIQUE DU NIGER · SIGEA-MEN · ${currentUser.structureNom.toUpperCase()}`,
      referenceCode: `RAP-CMD-${currentUser.matricule}-2026`,
      legalBase: 'Décrets N° 2021-319/PM, 2021-349/PRN et Arrêtés N° 0116/0117',
      authorName: `${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle})`,
      metrics: [
        { label: 'Supérieur Administratif Direct', value: hierarchieDirecte.superieurAdmin.titre },
        { label: 'Supérieur Technique Direct', value: hierarchieDirecte.superieurTechnique.titre },
        { label: 'Périmètre Sous Couverture', value: hierarchieDirecte.perimetreSubordonnes },
        { label: 'Données Territoriales Indexées', value: `${METRIQUES_32M_DONNEES.totalGlobal.toLocaleString('fr-FR')} points` }
      ],
      tables: [
        {
          title: 'Directives Reçues de la Hiérarchie Supérieure Directe',
          columns: [
            { header: 'Réf. Directive', key: 'reference', width: 40 },
            { header: 'Autorité Émettrice', key: 'emetteurTitre', width: 60 },
            { header: 'Objet Régalien', key: 'objet', width: 90 },
            { header: 'Statut', key: 'statut', width: 35 }
          ],
          data: instructionsSuperieures
        },
        {
          title: 'Dernières Remontées des Subordonnés de Toute la Couverture Territoriale',
          columns: [
            { header: 'Subordonné / Structure', key: 'subordonneNom', width: 55 },
            { header: 'Localité (Dép. / Commune / Hameau)', key: 'departement', width: 50 },
            { header: 'Titre de la Remontée', key: 'titre', width: 85 },
            { header: 'Statut Visa', key: 'statut', width: 35 }
          ],
          data: remonteesSubordonnes
        }
      ],
      notes: [
        `Données consolidées au sein du SIGEA-MEN conformément au Titre II du Cahier des Charges Technique.`,
        `Scellement cryptographique WORM d'État SHA-256 certifié opposable.`,
        `Garantie de continuité républicaine du Ministère central jusqu'aux 38 450 hameaux du Niger.`
      ],
      filename: `RAPPORT_COMMANDEMENT_WORKSPACE_${currentUser.matricule}.pdf`
    });
  };

  // Filtrage des demandes de validation multi-niveaux
  const filteredValidations = useMemo(() => {
    return allValidations.filter(item => {
      // Filtre scope
      if (selectedValidationScope === 'MES_VALIDATIONS') {
        const isPendingForMe = pendingForCurrentUser.some(p => p.id === item.id);
        if (!isPendingForMe) return false;
      }

      // Filtre module
      if (selectedValidationModule !== 'TOUS' && item.moduleSource !== selectedValidationModule) {
        return false;
      }

      // Filtre urgence
      if (selectedValidationUrgence !== 'TOUTES' && item.urgence !== selectedValidationUrgence) {
        return false;
      }

      // Filtre recherche textuelle
      if (searchSubordonne.trim()) {
        const q = searchSubordonne.toLowerCase();
        const matchesRef = item.reference.toLowerCase().includes(q);
        const matchesTitre = item.titre.toLowerCase().includes(q);
        const matchesDemandeur = item.demandeurNom.toLowerCase().includes(q);
        const matchesStructure = item.structureNom.toLowerCase().includes(q);
        const matchesRegion = (item.region || '').toLowerCase().includes(q);
        const matchesCommune = (item.commune || '').toLowerCase().includes(q);
        const matchesHameau = (item.hameau || '').toLowerCase().includes(q);
        if (!matchesRef && !matchesTitre && !matchesDemandeur && !matchesStructure && !matchesRegion && !matchesCommune && !matchesHameau) {
          return false;
        }
      }

      return true;
    });
  }, [allValidations, selectedValidationScope, selectedValidationModule, selectedValidationUrgence, searchSubordonne, pendingForCurrentUser]);

  // Vérifier si l'utilisateur actuel est habilité à arbitrer l'étape courante
  const isUserEligibleForCurrentStep = (item: DemandeValidationItem) => {
    if (item.statutGlobal !== 'EN_ATTENTE_VALIDATION') return false;
    const currentStep = item.etapes[item.etapeActuelleIndex];
    if (!currentStep || currentStep.statut !== 'EN_ATTENTE') return false;

    // Concordance de niveau hiérarchique
    const isLevelMatch = currentStep.niveauHierarchique === currentUser.niveau ||
      (currentUser.niveau === 0) || // Ministre peut arbitrer tous les niveaux
      (currentUser.niveau === 2 && currentStep.niveauHierarchique <= 4) || // SG
      (currentUser.niveau === 9 && currentStep.niveauHierarchique === 9) || // DREN
      (currentUser.niveau === 12 && currentStep.niveauHierarchique === 12) || // DDEN
      (currentUser.niveau === 13 && currentStep.niveauHierarchique === 13); // ICEP

    // Concordance territoriale
    if (currentUser.niveau >= 8 && currentUser.region && item.region) {
      if (item.region !== currentUser.region) return false;
    }

    return isLevelMatch;
  };

  // Badge et icône par module métier
  const getModuleBadge = (source: ModuleSourceValidation) => {
    switch (source) {
      case 'LOGISTIQUE':
        return { label: 'Logistique & Stocks', icon: <Boxes className="w-3.5 h-3.5 text-amber-700" />, bg: 'bg-amber-100 text-amber-900 border-amber-300' };
      case 'STAFFING_DRH':
        return { label: 'Staffing & DRH (Art. 1.8)', icon: <Users className="w-3.5 h-3.5 text-blue-700" />, bg: 'bg-blue-100 text-blue-900 border-blue-300' };
      case 'INFRASTRUCTURES':
        return { label: 'Infrastructures & BTP', icon: <Building2 className="w-3.5 h-3.5 text-emerald-800" />, bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
      case 'ACTES_REGALIENS':
        return { label: 'Actes Régaliens & Arrêtés', icon: <FileText className="w-3.5 h-3.5 text-indigo-700" />, bg: 'bg-indigo-100 text-indigo-900 border-indigo-300' };
      case 'CRISES_URGENCE':
        return { label: 'Crises & Urgence ESU', icon: <AlertOctagon className="w-3.5 h-3.5 text-red-700" />, bg: 'bg-red-100 text-red-900 border-red-300' };
      case 'ENSEIGNEMENT_PRIVE':
        return { label: 'Enseignement Privé', icon: <GraduationCap className="w-3.5 h-3.5 text-purple-700" />, bg: 'bg-purple-100 text-purple-900 border-purple-300' };
      case 'FINANCES_MATERIEL':
        return { label: 'Finances & CGDES', icon: <Briefcase className="w-3.5 h-3.5 text-teal-800" />, bg: 'bg-teal-100 text-teal-900 border-teal-300' };
      case 'EXAMENS':
        return { label: 'Examens Nationaux', icon: <BookOpen className="w-3.5 h-3.5 text-rose-700" />, bg: 'bg-rose-100 text-rose-900 border-rose-300' };
      case 'ORGANES_COMMUNAUTE':
        return { label: 'Organes Communautaires', icon: <Home className="w-3.5 h-3.5 text-amber-800" />, bg: 'bg-amber-100 text-amber-900 border-amber-300' };
      default:
        return { label: source, icon: <FileCheck2 className="w-3.5 h-3.5" />, bg: 'bg-slate-100 text-slate-800 border-slate-300' };
    }
  };

  // Action de validation d'une étape
  const handleConfirmApproval = async () => {
    if (!approvingItem) return;
    await ValidationService.validerEtape(
      approvingItem.id,
      currentUser,
      approvalComment,
      qtyAmendInput
    );
    setNotification(`Visa hiérarchique favorable apposé sur ${approvingItem.reference}. Dossier transmis à l'étape suivante.`);
    setApprovingItem(null);
    setQtyAmendInput(undefined);
    setTimeout(() => setNotification(null), 5000);
  };

  // Action de rejet formel
  const handleConfirmRejection = async () => {
    if (!rejectingItem || !rejectionMotifInput.trim()) return;
    await ValidationService.rejeterEtape(
      rejectingItem.id,
      currentUser,
      rejectionMotifInput
    );
    setNotification(`Dossier ${rejectingItem.reference} rejeté. Motif notifié au demandeur et scellé au journal WORM.`);
    setRejectingItem(null);
    setRejectionMotifInput('');
    setTimeout(() => setNotification(null), 5000);
  };

  // Export PDF du Visa de validation
  const handleExportVisaPdf = (item: DemandeValidationItem) => {
    DocumentExportService.exportToPdf({
      title: `Visa Hiérarchique Officiel - Circuit de Validation Multi-Niveaux`,
      subtitle: `RÉPUBLIQUE DU NIGER · SIGEA-MEN · ${item.structureNom.toUpperCase()}`,
      referenceCode: `VISA-${item.reference}`,
      legalBase: 'Arrêté N° 0117/MEN Titre II & Décret N° 2021-349/PRN',
      authorName: `${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle})`,
      metrics: [
        { label: 'Référence Demande', value: item.reference },
        { label: 'Module Métier Source', value: item.moduleSource },
        { label: 'Demandeur Officiel', value: `${item.demandeurNom} (${item.demandeurRole})` },
        { label: 'Statut du Circuit', value: item.statutGlobal }
      ],
      tables: [
        {
          title: 'Circuit d\'Approbation Hiérarchique Multi-Niveaux',
          columns: [
            { header: 'Ordre', key: 'ordre', width: 20 },
            { header: 'Acteur Attendu', key: 'acteurAttenduTitre', width: 65 },
            { header: 'Niveau', key: 'niveauHierarchique', width: 25 },
            { header: 'Statut Étape', key: 'statut', width: 35 },
            { header: 'Valideur / Date', key: 'valideurNom', width: 60 },
            { header: 'Commentaire Visa', key: 'commentaire', width: 75 }
          ],
          data: item.etapes.map(e => ({
            ordre: `Étape ${e.ordre}`,
            acteurAttenduTitre: e.acteurAttenduTitre,
            niveauHierarchique: `Niv. ${e.niveauHierarchique}`,
            statut: e.statut,
            valideurNom: e.valideurNom ? `${e.valideurNom} (${e.dateAction || ''})` : '-',
            commentaire: e.commentaire || '-'
          }))
        }
      ],
      notes: [
        `Dossier instruit dans le respect scrupuleux de l'organigramme officiel en 22 niveaux du Ministère de l'Éducation Nationale.`,
        `Scellement cryptographique WORM d'État SHA-256 certifié opposable.`,
        `Garantie d'arbitrage régalien du Ministère central jusqu'aux 38 450 hameaux du Niger.`
      ],
      filename: `VISA_HIERARCHIQUE_${item.reference}.pdf`
    });
  };

  return (
    <div className="space-y-4">
      {/* 0. Barre d'Interconnexion des Modules & Acteurs */}
      <ModuleInterconnectionBar
        currentModuleId="WORKSPACE"
        currentUser={currentUser}
        activeSubMenuLabel={activeSubModule}
        onNavigateToModule={onNavigateToModule}
        onOpenInterconnectionModal={onOpenInterconnectionModal}
        onOpenDelegationModal={onOpenDelegationModal}
      />

      {/* 1. Header du Workspace Personnalisé selon le Rôle et l'Organigramme */}
      <div 
        className="rounded-2xl border p-4 sm:p-5 shadow-sm relative overflow-hidden"
        style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span 
                className="font-mono font-bold uppercase flex items-center gap-1.5"
                style={{ color: currentTheme.colors.accentPrimary }}
              >
                <Network className="w-3.5 h-3.5" />
                Organigramme MEN · Niveau {currentUser.niveau}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                Ligne de Commandement Active
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                32 050 000 Données Territoriales
              </span>
            </div>

            <h2
              className="text-2xl sm:text-3xl font-black tracking-tight leading-tight"
              style={{ color: currentTheme.colors.textPrimary, textWrap: 'balance' }}
            >
              Workspace de Commandement : {currentUser.prenom} {currentUser.nom}
            </h2>
            
            <p className="text-sm sm:text-base max-w-4xl leading-relaxed" style={{ color: currentTheme.colors.textSecondary }}>
              Espace de pilotage hiérarchique républicain : centralisation des <strong>directives descendantes</strong> de vos supérieurs hiérarchiques directs (administratifs et techniques) et supervision des <strong>remontées ascendantes</strong> de tous les subordonnés de votre périmètre sous couverture, de la région jusqu&apos;aux hameaux les plus reculés.
            </p>
          </div>

          {/* Actions rapides */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setActiveTab('NOUVELLE_DIRECTIVE')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-sm hover:opacity-95 transition-all cursor-pointer"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              <Send className="w-3.5 h-3.5" />
              Émettre une Directive à mes Subordonnés
            </button>
            <button
              onClick={handleExportRapportCommandement}
              className="px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              Exporter Bilan Hiérarchique (PDF)
            </button>
          </div>
        </div>

        {/* Bannière de notification */}
        {notification && (
          <div className="mt-4 p-3 rounded-xl border flex items-center gap-2.5 text-xs font-bold bg-emerald-50 text-emerald-900 border-emerald-300 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Matrice des 2 Supérieurs Directs (Administratif et Technique) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-5 pt-4 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
          {/* Supérieur Administratif Direct */}
          <div className="p-3.5 rounded-xl border bg-white shadow-2xs space-y-1.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase">
              <span className="flex items-center gap-1.5 text-blue-700">
                <ArrowUpRight className="w-3.5 h-3.5" />
                Supérieur Administratif Direct
              </span>
              <span className="text-[10px] font-mono bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded border border-blue-200">Tutelle Voie Directe</span>
            </div>
            <div className="font-extrabold text-sm text-slate-900">
              {hierarchieDirecte.superieurAdmin.titre}
            </div>
            <div className="text-xs text-slate-600">
              {hierarchieDirecte.superieurAdmin.nom} · <span className="font-medium text-slate-500">{hierarchieDirecte.superieurAdmin.structure}</span>
            </div>
            <div className="text-[10px] text-slate-400 italic">
              Base légale : {hierarchieDirecte.superieurAdmin.baseLegale}
            </div>
          </div>

          {/* Supérieur Technique Direct */}
          <div className="p-3.5 rounded-xl border bg-white shadow-2xs space-y-1.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase">
              <span className="flex items-center gap-1.5 text-purple-700">
                <ArrowUpRight className="w-3.5 h-3.5" />
                Supérieur Technique Direct
              </span>
              <span className="text-[10px] font-mono bg-purple-50 text-purple-800 px-1.5 py-0.5 rounded border border-purple-200">Tutelle Sectorielle</span>
            </div>
            <div className="font-extrabold text-sm text-slate-900">
              {hierarchieDirecte.superieurTechnique.titre}
            </div>
            <div className="text-xs text-slate-600">
              {hierarchieDirecte.superieurTechnique.nom} · <span className="font-medium text-slate-500">{hierarchieDirecte.superieurTechnique.structure}</span>
            </div>
            <div className="text-[10px] text-slate-400 italic">
              Base légale : {hierarchieDirecte.superieurTechnique.baseLegale}
            </div>
          </div>

          {/* Périmètre de Commandement Sous Couverture */}
          <div className="p-3.5 rounded-xl border bg-white shadow-2xs space-y-1.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase">
              <span className="flex items-center gap-1.5 text-emerald-800">
                <ArrowDownLeft className="w-3.5 h-3.5" />
                Périmètre Subordonnés Directs
              </span>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded border border-emerald-200">Sous Juridiction</span>
            </div>
            <div className="font-extrabold text-sm text-slate-900 truncate">
              {hierarchieDirecte.perimetreSubordonnes}
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-900">
              <span>{hierarchieDirecte.totalSousCouverture.etab.toLocaleString('fr-FR')} Établissements</span>
              <span>·</span>
              <span>{hierarchieDirecte.totalSousCouverture.staff.toLocaleString('fr-FR')} Agents</span>
            </div>
            <div className="text-[10px] text-slate-400">
              {hierarchieDirecte.totalSousCouverture.eleves.toLocaleString('fr-FR')} élèves sous responsabilité
            </div>
          </div>
        </div>
      </div>

      {/* 2. Onglets de Navigation du Workspace */}
      <div className="flex flex-wrap items-center gap-1 border-b pb-1"style={{ borderColor: currentTheme.colors.borderColorHex }}>
        <button
          onClick={() => setActiveTab('VUE_GENERALE')}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'VUE_GENERALE' ? 'border-t border-x shadow-xs font-black' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'VUE_GENERALE' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'VUE_GENERALE' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Building2 className="w-3.5 h-3.5" />
          Vue d'Ensemble du Commandement
        </button>

        <button
          onClick={() => setActiveTab('MES_MODULES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'MES_MODULES' ? 'border-t border-x shadow-xs font-black' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'MES_MODULES' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'MES_MODULES' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <FileText className="w-3.5 h-3.5 text-amber-600" />
          <span>Mes Modules & Formulaires Métier</span>
          <span className="bg-amber-100 text-amber-900 border border-amber-300 font-mono text-[10px] px-1.5 py-0.2 rounded-full font-bold">
            {hierarchieDirecte.modulesHabilites.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('CHAINE_HIERARCHIQUE')}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'CHAINE_HIERARCHIQUE' ? 'border-t border-x shadow-xs font-black' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'CHAINE_HIERARCHIQUE' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'CHAINE_HIERARCHIQUE' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Network className="w-3.5 h-3.5 text-blue-600" />
          Chaîne de Commandement & Organigramme
        </button>

        <button
          onClick={() => setActiveTab('VALIDATIONS_HIERARCHIQUES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'VALIDATIONS_HIERARCHIQUES' ? 'border-t border-x shadow-xs font-black' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'VALIDATIONS_HIERARCHIQUES' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'VALIDATIONS_HIERARCHIQUES' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Validations Hiérarchiques Multi-Niveaux</span>
          {pendingForCurrentUser.length > 0 ? (
            <span className="bg-red-600 text-white font-mono text-[10px] px-1.5 py-0.2 rounded-full font-black animate-pulse">
              {pendingForCurrentUser.length} en attente
            </span>
          ) : (
            <span className="bg-slate-200 text-slate-700 font-mono text-[10px] px-1.5 py-0.2 rounded-full">
              {allValidations.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('SUPERIEURS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'SUPERIEURS' ? 'border-t border-x shadow-xs font-black' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'SUPERIEURS' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'SUPERIEURS' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <ArrowUpRight className="w-3.5 h-3.5 text-blue-600" />
          Directives Reçues de mes Supérieurs ({instructionsSuperieures.length})
        </button>

        <button
          onClick={() => setActiveTab('SUBORDONNES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'SUBORDONNES' ? 'border-t border-x shadow-xs font-black' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'SUBORDONNES' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'SUBORDONNES' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
          Remontées Terrain de mes Subordonnés ({remonteesSubordonnes.length})
        </button>

        <button
          onClick={() => setActiveTab('TERRITOIRE_HAMEAUX')}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'TERRITOIRE_HAMEAUX' ? 'border-t border-x shadow-xs font-black' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'TERRITOIRE_HAMEAUX' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'TERRITOIRE_HAMEAUX' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Compass className="w-3.5 h-3.5 text-amber-600" />
          Maillage 32 050 000 Données (Commune ➔ Hameau)
        </button>

        <button
          onClick={() => setActiveTab('NOUVELLE_DIRECTIVE')}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'NOUVELLE_DIRECTIVE' ? 'border-t border-x shadow-xs font-black' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'NOUVELLE_DIRECTIVE' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'NOUVELLE_DIRECTIVE' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Send className="w-3.5 h-3.5 text-purple-600" />
          Diffuser une Directive Officielle
        </button>
      </div>

      {/* CONTENU ONGLET 1 : VUE D'ENSEMBLE DU COMMANDEMENT */}
      {activeTab === 'VUE_GENERALE' && (
        <div className="space-y-5">
          {/* Les 32 050 000 Données Réparties du Niger */}
          <div 
            className="p-6 rounded-2xl border shadow-sm bg-white space-y-4"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div>
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-700" />
                  <h3 className="text-base font-black text-slate-900">
                    Référentiel Consolidé : 32 050 000 Données Scolaires & Territoriales
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Indexation souveraine intégrale des 8 régions, 67 départements, 266 communes, 12 500 villages et 38 450 hameaux du Niger.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl text-right">
                <div className="text-[10px] font-bold uppercase text-blue-700 tracking-wider">Volume Données Indexées</div>
                <div className="text-lg font-black text-blue-950 font-mono">
                  {METRIQUES_32M_DONNEES.totalGlobal.toLocaleString('fr-FR')} pts
                </div>
              </div>
            </div>

            {/* Grille des 6 Piliers de Données */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {METRIQUES_32M_DONNEES.repartitionFonctionnelle.map((pilier, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-300 transition-all space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900">{pilier.categorie}</span>
                  </div>
                  <div className="text-xl font-black text-blue-800 font-mono">
                    {pilier.volume.toLocaleString('fr-FR')} <span className="text-[10px] font-semibold text-slate-500">enregistrements</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    {pilier.description}
                  </p>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                    <div 
                      className="h-full bg-blue-600 rounded-full" 
                      style={{ width: `${(pilier.volume / METRIQUES_32M_DONNEES.totalGlobal) * 300}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Résumé territorial */}
            <div className="p-3 rounded-xl border bg-blue-50/50 border-blue-200 grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Régions</span>
                <strong className="text-sm font-black text-slate-900">8</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Départements</span>
                <strong className="text-sm font-black text-slate-900">67</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Communes</span>
                <strong className="text-sm font-black text-slate-900">266</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Villages Admin</span>
                <strong className="text-sm font-black text-slate-900">12 500</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Hameaux & Campements</span>
                <strong className="text-sm font-black text-blue-700 font-mono">38 450</strong>
              </div>
            </div>
          </div>

          {/* Deux colonnes : Synthèse Directives Supérieures vs Synthèse Remontées Subordonnés */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Colonne 1 : Directives Récentes des Supérieurs */}
            <div className="bg-white rounded-2xl border p-5 shadow-xs space-y-3.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <div className="flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4 text-blue-600" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Instructions Reçues de la Hiérarchie Directe
                  </h4>
                </div>
                <button
                  onClick={() => setActiveTab('SUPERIEURS')}
                  className="text-[11px] font-bold text-blue-700 hover:underline flex items-center gap-1"
                >
                  Voir tout ({instructionsSuperieures.length})
                </button>
              </div>

              <div className="space-y-3">
                {instructionsSuperieures.map(inst => (
                  <div key={inst.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900">
                        {inst.reference}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        inst.priorite === 'URGENTE_CRITIQUE' ? 'bg-red-100 text-red-800 animate-pulse' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {inst.priorite === 'URGENTE_CRITIQUE' ? '🚨 Urgence Critique' : 'Priorité Haute'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900">{inst.objet}</div>
                    <div className="text-[11px] text-slate-600 line-clamp-2">{inst.contenuDirective}</div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200">
                      <span>Émetteur : {inst.emetteurTitre}</span>
                      <span>Délai : {inst.delaiConformite}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Colonne 2 : Remontées Récentes des Subordonnés de la Région */}
            <div className="bg-white rounded-2xl border p-5 shadow-xs space-y-3.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <div className="flex items-center gap-2">
                  <ArrowDownLeft className="w-4 h-4 text-emerald-700" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Dernières Remontées des Subordonnés de la Couverture
                  </h4>
                </div>
                <button
                  onClick={() => setActiveTab('SUBORDONNES')}
                  className="text-[11px] font-bold text-emerald-800 hover:underline flex items-center gap-1"
                >
                  Gérer tout ({remonteesSubordonnes.length})
                </button>
              </div>

              <div className="space-y-3">
                {remonteesSubordonnes.map(rem => (
                  <div key={rem.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                        {rem.reference}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        rem.statut === 'A_VISER' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                      }`}>
                        {rem.statut === 'A_VISER' ? '⏳ À Viser par le Chef' : '✓ Visé Conforme'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900">{rem.titre}</div>
                    <div className="text-[11px] text-slate-600 line-clamp-2">{rem.resume}</div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200">
                      <span>Origine : {rem.subordonneRole}</span>
                      <span className="font-bold text-slate-700">{rem.departement} · {rem.commune}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : DIRECTIVES REÇUES DE MES SUPÉRIEURS DIRECTS */}
      {activeTab === 'SUPERIEURS' && (
        <div className="space-y-4">
          <div 
            className="p-4 rounded-xl border bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Directives, Lettres de Mission & Arrêtés Reçus des Supérieurs
              </h3>
              <p className="text-xs text-slate-500">
                Canal descendant direct de votre Supérieur Administratif et de vos Tutelles Techniques Centrales.
              </p>
            </div>
            <span className="text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
              {instructionsSuperieures.length} Directives Notifiées
            </span>
          </div>

          <div className="space-y-4">
            {instructionsSuperieures.map(inst => (
              <div 
                key={inst.id}
                className="p-5 rounded-2xl border bg-white shadow-xs space-y-3.5 transition-all hover:border-blue-300"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                      {inst.reference}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      inst.typeHierarchie === 'ADMINISTRATIF_DIRECT' ? 'bg-indigo-100 text-indigo-900' : 'bg-purple-100 text-purple-900'
                    }`}>
                      {inst.typeHierarchie === 'ADMINISTRATIF_DIRECT' ? '🏛️ Supérieur Administratif' : '⚙️ Supérieur Technique'}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      inst.priorite === 'URGENTE_CRITIQUE' ? 'bg-red-100 text-red-800 animate-pulse' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Priorité: {inst.priorite}
                    </span>
                  </div>

                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded ${
                    inst.statut === 'EXECUTEE_CONFORME' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                  }`}>
                    Statut: {inst.statut}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Autorité Émettrice</span>
                    <div className="font-bold text-slate-900">{inst.emetteurTitre}</div>
                    <div className="text-[11px] text-slate-500">{inst.emetteurNom}</div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Calendrier & Échéance</span>
                    <div className="text-slate-800">Émise le : {inst.dateEmission}</div>
                    <div className="text-red-700 font-bold">Délai impératif : {inst.delaiConformite}</div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Cadre Juridique Opposable</span>
                    <div className="text-slate-700">{inst.baseLegale}</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border bg-slate-50 space-y-1.5">
                  <div className="text-xs font-black text-slate-900">{inst.objet}</div>
                  <p className="text-xs text-slate-700 leading-relaxed">{inst.contenuDirective}</p>
                </div>

                {/* Actions attendues */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Actions Attendues de Votre Part :</span>
                  <div className="flex flex-wrap gap-2">
                    {inst.actionsAttendues.map((act, i) => (
                      <span key={i} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-blue-600" />
                        {act}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bouton d'accusé de réception ou exécution */}
                <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <span className="text-[11px] text-slate-400 italic">
                    Accusé d'exécution certifié dans le journal d'audit WORM de l'État
                  </span>

                  {inst.statut !== 'EXECUTEE_CONFORME' ? (
                    <button
                      onClick={() => handleAccuserReceptionInstruction(inst.id)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Accuser Exécution Conforme à l'Émetteur
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Directive Exécutée et Notifiée
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : REMONTÉES TERRAIN DE MES SUBORDONNÉS */}
      {activeTab === 'SUBORDONNES' && (
        <div className="space-y-4">
          <div 
            className="p-4 rounded-xl border bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par subordonné, titre, commune, hameau..."
                  value={searchSubordonne}
                  onChange={(e) => setSearchSubordonne(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded-md border focus:outline-none bg-white"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                />
              </div>

              <select
                value={selectedDepartementFilter}
                onChange={(e) => setSelectedDepartementFilter(e.target.value)}
                className="text-xs p-1.5 rounded-md border bg-white"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <option value="TOUS">Tous les Départements sous Couverture</option>
                <option value="Madarounfa">Madarounfa</option>
                <option value="Dakoro">Dakoro</option>
                <option value="Kollo">Kollo</option>
                <option value="Mirriah">Mirriah</option>
                <option value="Bosso">Bosso</option>
                <option value="Niamey 1">Niamey 1</option>
                <option value="Niamey 4">Niamey 4</option>
              </select>
            </div>

            <div className="text-xs font-bold text-slate-500">
              {filteredRemontees.length} remontée(s) affichée(s)
            </div>
          </div>

          <div className="space-y-4">
            {filteredRemontees.map(rem => (
              <div 
                key={rem.id}
                className="p-5 rounded-2xl border bg-white shadow-xs space-y-3.5"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                      {rem.reference}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {rem.structureNom}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Niveau {rem.niveauHierarchique}
                    </span>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    rem.statut === 'A_VISER' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                  }`}>
                    {rem.statut === 'A_VISER' ? '⏳ En attente de votre visa de Chef' : '✓ Visé par vous'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Subordonné Émetteur</span>
                    <div className="font-bold text-slate-900">{rem.subordonneNom}</div>
                    <div className="text-[11px] text-slate-600">{rem.subordonneRole}</div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Localisation Précise (jusqu'au Hameau)</span>
                    <div className="text-slate-800 font-bold">{rem.region} · Dép. {rem.departement}</div>
                    <div className="text-[11px] text-slate-600">
                      Commune : {rem.commune} · Village : {rem.village}
                      {rem.hameau && <span className="text-blue-700 font-bold"> · ({rem.hameau})</span>}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Date de Transmission</span>
                    <div className="text-slate-800 font-mono">{rem.dateTransmission}</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border bg-slate-50 space-y-2">
                  <div className="text-xs font-bold text-slate-900">{rem.titre}</div>
                  <p className="text-xs text-slate-700 leading-relaxed">{rem.resume}</p>
                  
                  {/* Données chiffrées rattachées */}
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-200">
                    {Object.entries(rem.donneesChiffrees).map(([k, v], i) => (
                      <span key={i} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px]">
                        <strong className="text-slate-500">{k} :</strong> <span className="font-bold text-blue-800 font-mono">{v}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {rem.reponseChef && (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 italic">
                    « {rem.reponseChef} »
                  </div>
                )}

                {/* Actions du Chef sur la remontée */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <div className="text-[11px] text-slate-400">
                    Visa opposable selon l'article 1.8 et les organigrammes du Titre II
                  </div>

                  {rem.statut === 'A_VISER' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleArbitrerRemontee(rem.id, 'VISE_AVIS_FAVORABLE')}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Viser & Émettre Avis Favorable
                      </button>
                      <button
                        onClick={() => handleArbitrerRemontee(rem.id, 'TRANSMIS_HIERARCHIE')}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        Transmettre à mon Supérieur
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : EXPLORATEUR DU MAILLAGE DES 32 050 000 DONNÉES (JUSQU'AU HAMEAU) */}
      {activeTab === 'TERRITOIRE_HAMEAUX' && (
        <div className="space-y-4">
          <div 
            className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-amber-600" />
                  <h3 className="text-base font-black text-slate-900">
                    Exploration Géospatiale & Données Déconcentrées (Commune ➔ Village ➔ Hameau)
                  </h3>
                </div>
                <span className="font-mono text-xs font-black bg-amber-100 text-amber-900 px-3 py-1 rounded-full border border-amber-300">
                  38 450 Hameaux Recensés au Niger
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Visualisation des données consolidées de chaque point d'enseignement, campement pastoral et hameau de culture sous votre juridiction.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Filtrer par nom de hameau, village, commune, département..."
                  value={selectedHameauFilter}
                  onChange={(e) => setSelectedHameauFilter(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded-md border focus:outline-none bg-white"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                />
              </div>

              <div className="text-xs font-semibold text-slate-500">
                {filteredHameaux.length} localité(s) de base affichée(s)
              </div>
            </div>

            {/* Tableau des Hameaux et données associées */}
            <div className="rounded-xl border overflow-hidden" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Hameau / Campement</th>
                      <th className="py-2.5 px-3">Village / Commune / Dép.</th>
                      <th className="py-2.5 px-3">Population / Scolarisables</th>
                      <th className="py-2.5 px-3">Taux de Scolarisation</th>
                      <th className="py-2.5 px-3">École de Rattachement</th>
                      <th className="py-2.5 px-3">Accès Eau WASH</th>
                      <th className="py-2.5 px-3">Données SIGEA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredHameaux.map((ham) => (
                      <tr key={ham.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3">
                          <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                            <Tent className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>{ham.nomHameau}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">{ham.id}</div>
                        </td>

                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-800">{ham.villageRattachement}</div>
                          <div className="text-[11px] text-slate-500">Commune de {ham.commune} ({ham.departement})</div>
                        </td>

                        <td className="py-3 px-3 font-mono">
                          <div className="font-bold text-slate-900">{ham.populationEstimee.toLocaleString('fr-FR')} hab.</div>
                          <div className="text-[11px] text-blue-700 font-semibold">{ham.enfantsInscrits} / {ham.enfantsAgeScolaire} scolarisés</div>
                        </td>

                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-emerald-800">{ham.tauxScolarisationLocal}%</span>
                          </div>
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden mt-0.5">
                            <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${ham.tauxScolarisationLocal}%` }} />
                          </div>
                        </td>

                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-800">{ham.ecoleRattachement}</div>
                          <div className="text-[10px] text-slate-500">À {ham.distanceEcoleKm} km {ham.cantineActive && '· Cantine active'}</div>
                        </td>

                        <td className="py-3 px-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            ham.etatAccesWASH === 'POTABLE_CONFORME' ? 'bg-emerald-100 text-emerald-800' :
                            ham.etatAccesWASH === 'PUITS_PASTORAL' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {ham.etatAccesWASH === 'POTABLE_CONFORME' ? '💧 Eau Potable' :
                             ham.etatAccesWASH === 'PUITS_PASTORAL' ? '🚰 Puits Pastoral' : '⚠️ Sans Eau'}
                          </span>
                        </td>

                        <td className="py-3 px-3 font-mono font-bold text-blue-900">
                          {ham.donneesIndexeesTotal.toLocaleString('fr-FR')} pts
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 5 : DIFFUSER UNE NOUVELLE DIRECTIVE */}
      {activeTab === 'NOUVELLE_DIRECTIVE' && (
        <div 
          className="p-6 rounded-2xl border bg-white shadow-xs space-y-4 max-w-3xl mx-auto"
          style={{ borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div className="flex items-center gap-2">
              <Send className="w-5 h-5 text-purple-700" />
              <h3 className="text-base font-black text-slate-900">
                Diffusion d'une Directive aux Subordonnés Territoriaux
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Envoi d'un ordre de service ou d'une directive d'application opposable à tous les acteurs sous votre couverture de commandement.
            </p>
          </div>

          <form onSubmit={handleEnvoyerDirective} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Périmètre de Diffusion des Subordonnés</label>
              <select
                value={directiveForm.destinatairesNiveau}
                onChange={(e) => setDirectiveForm({ ...directiveForm, destinatairesNiveau: e.target.value })}
                className="w-full p-2.5 rounded-lg border bg-white"
              >
                <option value="SUBORDONNES_REGION">Tous les DDEN, ICEP et Établissements sous ma juridiction</option>
                <option value="DDEN_UNIQUEMENT">Directeurs Départementaux DDEN uniquement</option>
                <option value="ICEP_UNIQUEMENT">Inspecteurs de l'Enseignement Primaire (ICEP) uniquement</option>
                <option value="CHEFS_ETABLISSEMENTS">Directeurs d'Écoles, Collèges et Lycées</option>
                <option value="LOCALITES_VULNERABLES">Communes et Hameaux en zone prioritaire / ESU</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Niveau de Priorité Républicaine</label>
                <select
                  value={directiveForm.priorite}
                  onChange={(e) => setDirectiveForm({ ...directiveForm, priorite: e.target.value as any })}
                  className="w-full p-2.5 rounded-lg border bg-white"
                >
                  <option value="NORMALE">Normale (Planification ordinaire)</option>
                  <option value="HAUTE">Haute (Échéance de rentrée)</option>
                  <option value="URGENTE_CRITIQUE">Urgente & Critique (Astreinte 48h)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Délai d'Exécution Imposé</label>
                <input
                  required
                  type="date"
                  value={directiveForm.delaiConformite}
                  onChange={(e) => setDirectiveForm({ ...directiveForm, delaiConformite: e.target.value })}
                  className="w-full p-2.5 rounded-lg border bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Objet de la Directive Officielle</label>
              <input
                required
                type="text"
                placeholder="Ex: Instruction relative au pointage contradictoire des manuels et assiduité..."
                value={directiveForm.objet}
                onChange={(e) => setDirectiveForm({ ...directiveForm, objet: e.target.value })}
                className="w-full p-2.5 rounded-lg border bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Contenu & Prescriptions Réglementaires</label>
              <textarea
                required
                rows={5}
                placeholder="Détail des prescriptions, des rapports exigés et des sanctions applicables en cas de non-respect..."
                value={directiveForm.contenu}
                onChange={(e) => setDirectiveForm({ ...directiveForm, contenu: e.target.value })}
                className="w-full p-3 rounded-lg border bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Fondement Juridique Opposable</label>
              <input
                type="text"
                value={directiveForm.baseLegale}
                onChange={(e) => setDirectiveForm({ ...directiveForm, baseLegale: e.target.value })}
                className="w-full p-2 rounded-lg border bg-slate-50 text-slate-600 font-mono text-[11px]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setActiveTab('VUE_GENERALE')}
                className="px-4 py-2 rounded-lg border hover:bg-slate-50 font-bold"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg text-white font-bold flex items-center gap-1.5 shadow-sm hover:opacity-95"
                style={{ backgroundColor: currentTheme.colors.accentPrimary }}
              >
                <Send className="w-3.5 h-3.5" />
                Signer & Diffuser aux Subordonnés
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONTENU ONGLET : MES MODULES ET FORMULAIRES METIER */}
      {activeTab === 'MES_MODULES' && (
        <ActorModulesAndFormsView 
          currentUser={currentUser} 
          onNavigateToModule={onNavigateToModule} 
        />
      )}

      {/* CONTENU ONGLET : CHAINE DE COMMANDEMENT & ORGANIGRAMME */}
      {activeTab === 'CHAINE_HIERARCHIQUE' && (
        <ActorHierarchyChainView 
          currentUser={currentUser} 
          onNavigateToModule={onNavigateToModule} 
        />
      )}

      {/* CONTENU ONGLET 6 : VALIDATIONS HIÉRARCHIQUES MULTI-NIVEAUX */}
      {activeTab === 'VALIDATIONS_HIERARCHIQUES' && (
        <div className="space-y-5">
          {/* En-tête du Circuit Multi-Niveaux */}
          <div 
            className="p-5 rounded-2xl border bg-white shadow-xs space-y-3"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div>
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-black text-slate-900">
                    Système Centralisé de Validation Hiérarchique Multi-Niveaux (SIGEA-MEN)
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Conforme à l'Organigramme officiel (22 niveaux), aux Décrets N° 2021-319/PM et 2021-349/PRN. Visa régalien, contrôle de conformité et arbitrage direct des demandes de l'ensemble des modules métiers.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-300">
                  {pendingForCurrentUser.length} en attente de votre visa
                </span>
              </div>
            </div>

            {/* KPI Cards de l'onglet Validation */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="p-3 rounded-xl border border-red-200 bg-red-50/60">
                <span className="text-[10px] uppercase font-bold text-red-700 block">Mon Action Requise</span>
                <div className="text-xl font-black text-red-950 font-mono mt-0.5 flex items-center gap-2">
                  <span>{pendingForCurrentUser.length}</span>
                  {pendingForCurrentUser.length > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600 text-white animate-pulse">
                      Urgent
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-red-800">Dossiers bloqués à votre niveau</span>
              </div>

              <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/60">
                <span className="text-[10px] uppercase font-bold text-amber-800 block">Circuits Actifs</span>
                <div className="text-xl font-black text-amber-950 font-mono mt-0.5">
                  {allValidations.filter(v => v.statutGlobal === 'EN_ATTENTE_VALIDATION').length}
                </div>
                <span className="text-[10px] text-amber-900">En cours d'instruction dans le circuit</span>
              </div>

              <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/60">
                <span className="text-[10px] uppercase font-bold text-emerald-800 block">Validés Définitifs</span>
                <div className="text-xl font-black text-emerald-950 font-mono mt-0.5">
                  {allValidations.filter(v => v.statutGlobal === 'VALIDE_DEFINITIF').length}
                </div>
                <span className="text-[10px] text-emerald-900">Toutes étapes validées avec succès</span>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Rejets / Inconformités</span>
                <div className="text-xl font-black text-slate-800 font-mono mt-0.5">
                  {allValidations.filter(v => v.statutGlobal === 'REJETE').length}
                </div>
                <span className="text-[10px] text-slate-500">Motif tracé au journal WORM</span>
              </div>
            </div>
          </div>

          {/* Barre de filtres et bascule de périmètre */}
          <div 
            className="p-4 rounded-xl border bg-white shadow-xs space-y-3"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Bascule Scope : Mes Validations vs Toutes les Demandes */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                <button
                  onClick={() => setSelectedValidationScope('MES_VALIDATIONS')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    selectedValidationScope === 'MES_VALIDATIONS'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <CheckSquare className="w-3.5 h-3.5 text-red-600" />
                  <span>En Attente de Mon Visa</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    pendingForCurrentUser.length > 0 ? 'bg-red-600 text-white font-black' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {pendingForCurrentUser.length}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedValidationScope('TOUTES')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    selectedValidationScope === 'TOUTES'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span>Toutes les Requêtes de ma Juridiction</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 font-mono">
                    {allValidations.length}
                  </span>
                </button>
              </div>

              {/* Filtre par Module Métier Source */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedValidationModule}
                  onChange={(e) => setSelectedValidationModule(e.target.value)}
                  className="text-xs p-2 rounded-lg border bg-white focus:outline-none font-medium"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  <option value="TOUS">Tous les Modules Métiers</option>
                  <option value="LOGISTIQUE">Logistique & Stocks (Manuels, Tables, Kits)</option>
                  <option value="STAFFING_DRH">Staffing & RH (Enseignants, Règle 1.8)</option>
                  <option value="INFRASTRUCTURES">Infrastructures (Zéro Paillote, BTP, Eau)</option>
                  <option value="ACTES_REGALIENS">Actes Régaliens & Arrêtés Ministériels</option>
                  <option value="CRISES_URGENCE">Crises & Urgence ESU (Abris, Inondations)</option>
                  <option value="ENSEIGNEMENT_PRIVE">Enseignement Privé (Agréments d'ouverture)</option>
                  <option value="FINANCES_MATERIEL">Finances & CGDES (Subventions, Cantines)</option>
                  <option value="EXAMENS">Examens Nationaux (CEP, BEPC, Dérogations)</option>
                  <option value="ORGANES_COMMUNAUTE">Organes Communautaires (Comités CGDES)</option>
                </select>

                <select
                  value={selectedValidationUrgence}
                  onChange={(e) => setSelectedValidationUrgence(e.target.value)}
                  className="text-xs p-2 rounded-lg border bg-white focus:outline-none font-medium"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  <option value="TOUTES">Toutes Urgences</option>
                  <option value="URGENCE_ABSOLUE_CRIS">🚨 Urgence Absolue ESU</option>
                  <option value="HAUTE">Priorité Haute</option>
                  <option value="NORMALE">Priorité Normale</option>
                </select>
              </div>
            </div>

            {/* Champ de recherche libre */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher par référence, titre, école, code UEI, région, commune, hameau ou demandeur..."
                value={searchSubordonne}
                onChange={(e) => setSearchSubordonne(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border focus:outline-none bg-slate-50/50 focus:bg-white"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              />
            </div>
          </div>

          {/* Liste des cartes de validation */}
          <div className="space-y-4">
            {filteredValidations.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed text-center bg-white space-y-2" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="text-sm font-bold text-slate-800">Aucun dossier en attente avec ces filtres</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {selectedValidationScope === 'MES_VALIDATIONS' 
                    ? "Toutes les étapes requérant votre visa sont à jour pour votre périmètre hiérarchique."
                    : "Aucune demande ne correspond aux critères de recherche spécifiés."}
                </p>
              </div>
            ) : (
              filteredValidations.map((item) => {
                const badge = getModuleBadge(item.moduleSource);
                const isEligible = isUserEligibleForCurrentStep(item);
                const etapeCourante = item.etapes[item.etapeActuelleIndex];

                return (
                  <div
                    key={item.id}
                    className={`p-5 rounded-2xl border bg-white shadow-xs space-y-4 transition-all ${
                      isEligible ? 'ring-2 ring-emerald-500/30 border-emerald-400' : 'hover:border-slate-300'
                    }`}
                    style={{ borderColor: isEligible ? undefined : currentTheme.colors.border }}
                  >
                    {/* Header de la carte */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Badge Module Métier */}
                        <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 shadow-2xs ${badge.bg}`}>
                          {badge.icon}
                          {badge.label}
                        </span>

                        <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-300">
                          {item.reference}
                        </span>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          item.urgence === 'URGENCE_ABSOLUE_CRIS' ? 'bg-red-100 text-red-900 border border-red-300 animate-pulse' :
                          item.urgence === 'HAUTE' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {item.urgence === 'URGENCE_ABSOLUE_CRIS' ? '🚨 Urgence Absolue ESU' :
                           item.urgence === 'HAUTE' ? 'Priorité Haute' : 'Normal'}
                        </span>
                      </div>

                      {/* Statut Global du Circuit */}
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 ${
                          item.statutGlobal === 'VALIDE_DEFINITIF' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' :
                          item.statutGlobal === 'REJETE' ? 'bg-red-100 text-red-900 border border-red-300' :
                          'bg-amber-100 text-amber-900 border border-amber-300'
                        }`}>
                          {item.statutGlobal === 'VALIDE_DEFINITIF' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                          {item.statutGlobal === 'REJETE' && <XCircle className="w-3.5 h-3.5 text-red-600" />}
                          {item.statutGlobal === 'EN_ATTENTE_VALIDATION' && <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />}
                          <span>
                            {item.statutGlobal === 'VALIDE_DEFINITIF' ? '✓ Validé Définitivement' :
                             item.statutGlobal === 'REJETE' ? '✕ Dossier Rejeté' :
                             `Circuit en Cours (Étape ${item.etapeActuelleIndex + 1}/${item.etapes.length})`}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Titre et Détail de la demande */}
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-black text-slate-900">
                        {item.titre}
                      </h4>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {item.descriptionDetaillee}
                      </p>
                    </div>

                    {/* Alerte si rejet */}
                    {item.statutGlobal === 'REJETE' && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-950 text-xs flex items-start gap-2.5">
                        <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="block font-black text-red-900 uppercase text-[11px]">
                            Motif Formel du Rejet :
                          </strong>
                          <p className="text-red-800 mt-0.5">{item.motifRejet}</p>
                          {item.dateCloture && (
                            <span className="text-[10px] text-red-600 font-mono mt-1 block">
                              Clôturé le {item.dateCloture}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Cartouche d'Identification Territoriale & Demandeur */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Demandeur Officiel</span>
                        <div className="font-bold text-slate-900">{item.demandeurNom}</div>
                        <div className="text-[11px] text-slate-600">{item.demandeurRole}</div>
                        <div className="text-[10px] text-slate-400 font-mono">Soumis le {item.dateSoumission}</div>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Structure & Code UEI</span>
                        <div className="font-bold text-slate-900">{item.structureNom}</div>
                        <div className="text-[10px] font-mono text-blue-800 font-semibold">{item.codeUEI}</div>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Ancrage Territorial</span>
                        <div className="text-slate-800 font-medium">
                          Région {item.region} · Dép. {item.departement}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Commune de {item.commune} {item.village && `· ${item.village}`}
                        </div>
                        {item.hameau && (
                          <div className="text-[10px] text-amber-800 font-semibold flex items-center gap-1 mt-0.5">
                            <Tent className="w-3 h-3 text-amber-600" />
                            {item.hameau}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Données Métier Spécifiques (Tableaux, Chiffres, etc.) */}
                    {item.donneesMetier && (
                      <div className="p-3 rounded-xl border border-blue-100 bg-blue-50/40 text-xs space-y-1.5">
                        <span className="text-[10px] uppercase font-bold text-blue-900 block">
                          Données Spécifiques du Dossier Métier :
                        </span>
                        
                        {/* Si logistique avec articles */}
                        {item.donneesMetier.articles && (
                          <div className="flex flex-wrap gap-2">
                            {item.donneesMetier.articles.map((art: any, i: number) => (
                              <span key={i} className="bg-white px-2.5 py-1 rounded border border-blue-200 text-slate-800 font-semibold flex items-center gap-1.5">
                                <Boxes className="w-3 h-3 text-amber-600" />
                                <span>{art.quantiteDemandee} {art.unite || 'Unités'} · {art.designation}</span>
                                {art.quantiteAccordee !== undefined && (
                                  <span className="text-emerald-700 font-mono text-[10px] bg-emerald-50 px-1 rounded border border-emerald-200">
                                    Accordé: {art.quantiteAccordee}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Si montants financiers */}
                        {item.donneesMetier.montantFCFA && (
                          <div className="font-bold text-emerald-800 font-mono">
                            Montant Alloué : {item.donneesMetier.montantFCFA.toLocaleString('fr-FR')} FCFA · Période : {item.donneesMetier.periodeCouverte}
                          </div>
                        )}

                        {/* Si effectifs élèves */}
                        {item.donneesMetier.effectifEleves && (
                          <div className="text-slate-600 text-[11px]">
                            Effectif justifiant : <strong>{item.donneesMetier.effectifEleves} élèves scolarisés</strong>
                          </div>
                        )}
                      </div>
                    )}

                    {/* CIRCUIT STEPPER MULTI-NIVEAUX (VISUALISATION DE LA LIGNE DE COMMANDEMENT) */}
                    <div className="space-y-2 pt-2 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase">
                        <span className="flex items-center gap-1.5">
                          <Network className="w-3.5 h-3.5 text-blue-600" />
                          Circuit d'Approbation Hiérarchique en {item.etapes.length} Étapes
                        </span>
                        <span className="font-mono text-slate-400">Organigramme MEN</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {item.etapes.map((etp) => (
                          <div
                            key={etp.id}
                            className={`p-3 rounded-xl border transition-all text-xs space-y-1.5 ${
                              etp.statut === 'VALIDE'
                                ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                                : etp.statut === 'EN_ATTENTE'
                                ? 'bg-amber-50/80 border-amber-300 text-amber-950 ring-2 ring-amber-400/40'
                                : etp.statut === 'REJETE'
                                ? 'bg-red-50 border-red-300 text-red-950'
                                : 'bg-slate-50/50 border-slate-200 text-slate-500 opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-[10px] px-1.5 py-0.2 rounded bg-white/80 border">
                                Étape {etp.ordre}
                              </span>
                              <span className="text-[10px] font-mono font-bold">
                                Niveau {etp.niveauHierarchique}
                              </span>
                            </div>

                            <div className="font-extrabold text-[11px] leading-tight">
                              {etp.acteurAttenduTitre}
                            </div>

                            <div className="text-[10px] flex items-center gap-1 font-semibold">
                              {etp.statut === 'VALIDE' && (
                                <span className="text-emerald-700 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  Visé le {etp.dateAction?.split(' ')[0] || 'Conforme'}
                                </span>
                              )}
                              {etp.statut === 'EN_ATTENTE' && (
                                <span className="text-amber-800 flex items-center gap-1 font-bold animate-pulse">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  En attente d'arbitrage
                                </span>
                              )}
                              {etp.statut === 'REJETE' && (
                                <span className="text-red-700 flex items-center gap-1 font-bold">
                                  <XCircle className="w-3 h-3 text-red-600" />
                                  Rejeté à ce niveau
                                </span>
                              )}
                              {etp.statut === 'NON_ATTEINT' && (
                                <span className="text-slate-400 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  Étape ultérieure
                                </span>
                              )}
                            </div>

                            {etp.valideurNom && (
                              <div className="text-[9px] text-slate-600 truncate border-t pt-1 border-slate-200/60">
                                Par: {etp.valideurNom}
                              </div>
                            )}

                            {etp.commentaire && (
                              <div className="text-[9px] text-slate-500 italic line-clamp-2">
                                « {etp.commentaire} »
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Barre d'Action du Chef / Supérieur Hiérarchique */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        {isEligible ? (
                          <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-300 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                            Votre visa hiérarchique est requis pour cette étape
                          </span>
                        ) : item.statutGlobal === 'EN_ATTENTE_VALIDATION' ? (
                          <span className="text-slate-500 italic text-[11px]">
                            Étape en cours sous la responsabilité de : <strong>{etapeCourante?.acteurAttenduTitre}</strong>
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Bouton d'export du Visa PDF */}
                        <button
                          onClick={() => handleExportVisaPdf(item)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                          style={{ borderColor: currentTheme.colors.borderColorHex }}
                          title="Générer le bordereau officiel de validation avec empreinte SHA-256"
                        >
                          <Download className="w-3.5 h-3.5 text-blue-600" />
                          <span>Exporter Visa (PDF)</span>
                        </button>

                        {/* Navigation vers le module source si disponible */}
                        {onNavigateToModule && (
                          <button
                            onClick={() => onNavigateToModule(item.moduleSource === 'STAFFING_DRH' ? 'STAFF_ETABLISSEMENT' : item.moduleSource)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                            style={{ borderColor: currentTheme.colors.borderColorHex }}
                          >
                            <Eye className="w-3.5 h-3.5 text-purple-600" />
                            <span>Voir Module {badge.label}</span>
                          </button>
                        )}

                        {/* Actions RÉGALIENNES DIRECTES : Si l'utilisateur a autorité pour cette étape */}
                        {isEligible && (
                          <>
                            <button
                              onClick={() => {
                                setRejectingItem(item);
                                setRejectionMotifInput('');
                              }}
                              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-300 flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5 text-red-600" />
                              <span>Rejeter le Dossier</span>
                            </button>

                            <button
                              onClick={() => {
                                setApprovingItem(item);
                                setApprovalComment('Vu et visé avec avis favorable conforme au cadre légal et aux besoins constatés.');
                                setQtyAmendInput(item.donneesMetier?.articles?.[0]?.quantiteDemandee);
                              }}
                              className="px-4 py-1.5 rounded-xl text-xs font-black text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Apposer Mon Visa Hiérarchique</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* MODAL 1 : VALIDATION HIÉRARCHIQUE FAVORABLE (AVEC AJUSTEMENT QUANTITÉS LOGISTIQUE OPTIONNEL) */}
      {approvingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs animate-in fade-in">
          <div 
            className="bg-white rounded-2xl shadow-2xl border w-full max-w-xl overflow-hidden flex flex-col space-y-4 p-6"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-black text-slate-900">
                  Apposition du Visa Hiérarchique Favorable
                </h3>
              </div>
              <button
                onClick={() => setApprovingItem(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-blue-900">{approvingItem.reference}</span>
                <span className="font-bold text-emerald-800">Étape {approvingItem.etapeActuelleIndex + 1} / {approvingItem.etapes.length}</span>
              </div>
              <div className="font-bold text-slate-900">{approvingItem.titre}</div>
              <div className="text-slate-600">Structure : {approvingItem.structureNom} ({approvingItem.codeUEI})</div>
              <div className="text-[10px] text-slate-400">Demandeur : {approvingItem.demandeurNom} ({approvingItem.demandeurRole})</div>
            </div>

            {/* Si logistique : possibilité pour le chef d'ajuster la quantité allouée */}
            {approvingItem.moduleSource === 'LOGISTIQUE' && approvingItem.donneesMetier?.articles && (
              <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/60 space-y-2 text-xs">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Boxes className="w-4 h-4 text-amber-700" />
                  Arbitrage des Quantités Logistiques Accordées :
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-amber-800 font-semibold block">
                    Quantité accordée (initialement demandée : {approvingItem.donneesMetier.articles[0]?.quantiteDemandee} {approvingItem.donneesMetier.articles[0]?.unite || 'Unités'})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={qtyAmendInput ?? approvingItem.donneesMetier.articles[0]?.quantiteDemandee}
                    onChange={(e) => setQtyAmendInput(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border bg-white text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-slate-500 italic block">
                    Le supérieur hiérarchique peut réviser la dotation selon la disponibilité des stocks régionaux.
                  </span>
                </div>
              </div>
            )}

            {/* Commentaire de visa */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-700">Commentaire du Visa Régalien & Mentions Spéciales :</label>
              <textarea
                rows={3}
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                className="w-full p-2.5 rounded-lg border bg-white focus:outline-none"
                placeholder="Précisez les instructions complémentaires ou conditions de mise en œuvre..."
              />
            </div>

            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Visa certifié par <strong>{currentUser.prenom} {currentUser.nom}</strong> ({currentUser.roleLibelle}). Scellement WORM d'État inaltérable.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <button
                type="button"
                onClick={() => setApprovingItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold border hover:bg-slate-50 text-slate-700"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmApproval}
                className="px-5 py-2 rounded-xl text-xs font-black text-white bg-emerald-700 hover:bg-emerald-800 shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Signer & Valider l'Étape
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2 : REJET HIÉRARCHIQUE AVEC JUSTIFICATION OBLIGATOIRE */}
      {rejectingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs animate-in fade-in">
          <div 
            className="bg-white rounded-2xl shadow-2xl border w-full max-w-xl overflow-hidden flex flex-col space-y-4 p-6"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3 border-red-200">
              <div className="flex items-center gap-2 text-red-700">
                <XCircle className="w-5 h-5 text-red-600" />
                <h3 className="text-base font-black">
                  Rejet Formel de la Demande Administrative
                </h3>
              </div>
              <button
                onClick={() => setRejectingItem(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs space-y-1">
              <div className="font-bold text-red-950">{rejectingItem.reference} · {rejectingItem.titre}</div>
              <div className="text-red-900">Établissement / Structure : {rejectingItem.structureNom}</div>
              <div className="text-[10px] text-red-700">Demandeur : {rejectingItem.demandeurNom}</div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-slate-800">
                Motif Circonstancié du Rejet <span className="text-red-600">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={rejectionMotifInput}
                onChange={(e) => setRejectionMotifInput(e.target.value)}
                placeholder="Exposé des motifs de refus (ex: non-conformité aux normes architecturales, dépassement d'enveloppe budgétaire, pièces justificatives d'état civil manquantes, effectifs physiques insuffisants...)"
                className="w-full p-2.5 rounded-lg border border-red-300 focus:outline-none bg-white text-xs text-slate-900"
              />
              <span className="text-[10px] text-slate-500 italic block">
                Ce motif sera notifié par écrit au demandeur et consigné de manière opposable dans le journal d'audit de l'État.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <button
                type="button"
                onClick={() => setRejectingItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold border hover:bg-slate-50 text-slate-700"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!rejectionMotifInput.trim()}
                onClick={handleConfirmRejection}
                className="px-5 py-2 rounded-xl text-xs font-black text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                Confirmer le Rejet Définitif
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
