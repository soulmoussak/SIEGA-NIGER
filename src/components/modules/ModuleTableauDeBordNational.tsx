// Module Tableau de Bord National (SIGEA Niger - Cabinet du Ministre & Secrétariat Général)
// Vue d'ensemble des activités opérationnelles, fonctionnelles et techniques de tous les acteurs
// Suivant l'organigramme administratif et décisionnel, y compris DREN, sociétés civiles et diaspora

import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  Globe2,
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Search,
  Filter,
  Download,
  Printer,
  ChevronRight,
  TrendingUp,
  HeartHandshake,
  Cpu,
  Layers,
  Sparkles,
  BarChart3,
  MapPin,
  FileText,
  Calendar,
  Send,
  ExternalLink,
  Info,
  DollarSign,
  GraduationCap,
  Briefcase,
  Sliders,
  Check,
  Radio,
  BookOpen,
  Award,
  RefreshCw,
  XCircle,
  Eye,
  Crown
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { GlobalTableExportButton } from '../common/GlobalTableExportButton';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { AuditTableauDeBordNationalScript } from '../admin/AuditTableauDeBordNationalScript';
import { useNationalDashboardData, TabTdbNational } from '../../utils/auditTools';
import { PRESET_USERS } from '../../data/masterData';
import { DrenReportingService } from '../../services/drenReportingService';
import { ModuleReportingDREN } from './dren/ModuleReportingDREN';
import { GraphiqueEvolutionScolarisationGenre } from './tdb/GraphiqueEvolutionScolarisationGenre';
import { EvolutionEffectifs5AnsRecharts } from '../tdb/EvolutionEffectifs5AnsRecharts';
import { AssistantPilotageNational } from '../tdb/AssistantPilotageNational';
import { StrategicDecisionSupport } from '../dashboard/StrategicDecisionSupport';
import { CrossModuleQualityObservatory } from '../analytics/CrossModuleQualityObservatory';
import { CrossModuleAnalyticsService } from '../../services/crossModuleAnalyticsService';
import { OperationsAnticipationConsole } from '../toolbox/OperationsAnticipationConsole';
import { GlobalPerformanceIndexCard } from '../dashboard/GlobalPerformanceIndexCard';
import { PredictiveAlertSystem } from '../dashboard/PredictiveAlertSystem';

export type NiveauActeur =
  | 'DECISIONNEL_CABINET'
  | 'CENTRAL_DIRECTIONS'
  | 'DECONCENTRE_DREN'
  | 'SOCIETE_CIVILE'
  | 'DIASPORA_NIGERIENNE';

export type CategorieActivite = 'OPERATIONNELLE' | 'FONCTIONNELLE' | 'TECHNIQUE';

export interface ActiviteNationale {
  id: string;
  titre: string;
  acteurResponsable: string;
  niveauActeur: NiveauActeur;
  categorie: CategorieActivite;
  entite: string;
  progressionPct: number;
  statut: 'TERMINE' | 'EN_COURS' | 'EN_ATTENTE' | 'ALERTE';
  dateEcheance: string;
  impactBudgetaireFcfa?: number;
  beneficiairesEstimes?: number;
  descriptionDetaillee: string;
  indicateurCle: string;
}

interface ModuleTableauDeBordNationalProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleTableauDeBordNational: React.FC<ModuleTableauDeBordNationalProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Sécurité utilisateur par défaut pour éviter toute erreur de déréférencement
  const safeUser: SIGEAUser = useMemo(() => {
    return currentUser || PRESET_USERS[0];
  }, [currentUser]);

  // Hook sécurisé de gestion et d'audit des données organisationnelles
  const {
    loading,
    error: dataError,
    activeTab,
    setActiveTab,
    auditReport,
    cabinetData,
    drenData,
    societeCivileData,
    diasporaData,
    hasCabinetAccess,
    hasDrenAccess
  } = useNationalDashboardData(safeUser, activeSubModule);

  // Filtres pour la vue consolidée
  const [selectedNiveau, setSelectedNiveau] = useState<string>('TOUS');
  const [selectedCategorie, setSelectedCategorie] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDrenRegion, setSelectedDrenRegion] = useState<string>('TOUTES');
  const [drenSubView, setDrenSubView] = useState<'CARTES' | 'REPORTING_CONSOLIDE'>(
    activeSubModule === 'tdb_reporting_dren' ? 'REPORTING_CONSOLIDE' : 'REPORTING_CONSOLIDE'
  );
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  // Génération directe du rapport consolidé PDF DREN
  const handleGenererRapportConsolidePdf = (region: string = selectedDrenRegion) => {
    setIsGeneratingPdf(true);
    try {
      const doc = DrenReportingService.generateConsolidatedPdfReport(region, safeUser);
      const filename = region === 'TOUTES'
        ? 'RAPPORT_CONSOLIDATION_NATIONALE_DREN_SIGEA_2026.pdf'
        : `FICHE_CONSOLIDEE_DREN_${region.toUpperCase()}_SIGEA_2026.pdf`;
      doc.save(filename);
      showToast(`Rapport consolidé PDF généré et téléchargé : ${filename}`);
    } catch (err) {
      console.error('Erreur export PDF DREN:', err);
      showToast('Erreur lors de la génération du rapport PDF.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Notifications toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Base des activités consolidées
  const [activites, setActivites] = useState<ActiviteNationale[]>([
    // Cabinet & SG
    {
      id: 'ACT-01',
      titre: 'Conseil National de l’Éducation & Arbitrage des Réformes 2026',
      acteurResponsable: 'Ministre & Secrétaire Général (SG)',
      niveauActeur: 'DECISIONNEL_CABINET',
      categorie: 'FONCTIONNELLE',
      entite: 'Cabinet du Ministre',
      progressionPct: 92,
      statut: 'EN_COURS',
      dateEcheance: '2026-10-15',
      impactBudgetaireFcfa: 45000000,
      beneficiairesEstimes: 3800000,
      descriptionDetaillee: 'Validation interministérielle de la feuille de route LOSEN V5 et cadrage budgétaire pluriannuel avec le Ministère des Finances.',
      indicateurCle: '14 réformes validées sur 16'
    },
    // Directions Générales Centrales
    {
      id: 'ACT-02',
      titre: 'Campagne Nationale de Rentrée & Affectation des 14 000 Enseignants',
      acteurResponsable: 'Direction Générale des Ressources Humaines (DGRH)',
      niveauActeur: 'CENTRAL_DIRECTIONS',
      categorie: 'OPERATIONNELLE',
      entite: 'DGRH / DFPC',
      progressionPct: 88,
      statut: 'EN_COURS',
      dateEcheance: '2026-10-20',
      beneficiairesEstimes: 14200,
      descriptionDetaillee: 'Affectations équilibrées tenant compte des zones d’accès restreint et déploiement du barème officiel de mutation.',
      indicateurCle: '88% des postes pourvus à J-10'
    },
    {
      id: 'ACT-03',
      titre: 'Sécurisation et Dématérialisation WORM des Épreuves d’Examens',
      acteurResponsable: 'Direction des Examens et Concours (DEXCO)',
      niveauActeur: 'CENTRAL_DIRECTIONS',
      categorie: 'TECHNIQUE',
      entite: 'DEXCO & DSI',
      progressionPct: 100,
      statut: 'TERMINE',
      dateEcheance: '2026-10-01',
      beneficiairesEstimes: 420000,
      descriptionDetaillee: 'Chiffrement SHA-256 et distribution scellée des sujets du CEP, BEPC et Baccalauréat dans les 8 régions.',
      indicateurCle: 'Zéro fuite, 100% centres connectés'
    },
    {
      id: 'ACT-04',
      titre: 'Programme National Zéro Paillote : Réception de 450 Salles en Dur',
      acteurResponsable: 'Direction des Infrastructures Scolaires (DIES)',
      niveauActeur: 'CENTRAL_DIRECTIONS',
      categorie: 'OPERATIONNELLE',
      entite: 'DIES',
      progressionPct: 79,
      statut: 'EN_COURS',
      dateEcheance: '2026-11-30',
      impactBudgetaireFcfa: 12500000000,
      beneficiairesEstimes: 22500,
      descriptionDetaillee: 'Remplacement des classes en paillotes à Niamey, Maradi et Zinder par des structures durables avec panneaux solaires.',
      indicateurCle: '356/450 salles livrées avec PV officiel'
    },
    // DREN Déconcentrées
    {
      id: 'ACT-05',
      titre: 'Supervision des 36 Inspections Pédagogiques Régionales (ICEP)',
      acteurResponsable: 'Direction Régionale de l’Éducation (DREN Tillabéri)',
      niveauActeur: 'DECONCENTRE_DREN',
      categorie: 'FONCTIONNELLE',
      entite: 'DREN Tillabéri',
      progressionPct: 85,
      statut: 'EN_COURS',
      dateEcheance: '2026-10-25',
      beneficiairesEstimes: 84000,
      descriptionDetaillee: 'Rondes d’inspection pédagogique et évaluation des besoins en cantines scolaires d’urgence dans la zone du fleuve.',
      indicateurCle: '92 visites CAPED effectuées'
    },
    // Société Civile
    {
      id: 'ACT-06',
      titre: 'Mobilisation Communautaire des COGES & Cantines d’Urgence PAM',
      acteurResponsable: 'Fédération Nationale des COGES / CGDES & PAM Niger',
      niveauActeur: 'SOCIETE_CIVILE',
      categorie: 'OPERATIONNELLE',
      entite: 'Société Civile & Partenaires',
      progressionPct: 94,
      statut: 'TERMINE',
      dateEcheance: '2026-10-10',
      beneficiairesEstimes: 185000,
      descriptionDetaillee: 'Distribution de vivres locaux et gestion participative des repas scolaires (750 Kcal) dans les zones vulnérables.',
      indicateurCle: '1 240 comités COGES formés'
    },
    {
      id: 'ACT-07',
      titre: 'Observatoire Citoyen de la Transparence Scolaire (ONG Aide & Action)',
      acteurResponsable: 'Consortium des ONG Éducatives du Niger',
      niveauActeur: 'SOCIETE_CIVILE',
      categorie: 'FONCTIONNELLE',
      entite: 'Société Civile',
      progressionPct: 82,
      statut: 'EN_COURS',
      dateEcheance: '2026-11-15',
      beneficiairesEstimes: 50000,
      descriptionDetaillee: 'Audits communautaires sur l’assiduité des enseignants et l’utilisation équitable des fournitures scolaires gratuites.',
      indicateurCle: '320 écoles auditées avec rapport public'
    },
    // Diaspora Nigérienne
    {
      id: 'ACT-08',
      titre: 'Programme Diaspora-Éducation : 50 Laboratoires Numériques Solaires',
      acteurResponsable: 'Haut Conseil des Nigériens de l’Extérieur (HCNE Paris/Abidjan/NY)',
      niveauActeur: 'DIASPORA_NIGERIENNE',
      categorie: 'TECHNIQUE',
      entite: 'Diaspora & Associations d’Anciens Élèves',
      progressionPct: 88,
      statut: 'EN_COURS',
      dateEcheance: '2026-12-05',
      impactBudgetaireFcfa: 350000000,
      beneficiairesEstimes: 28000,
      descriptionDetaillee: 'Financement et acheminement de 50 serveurs Kolibri, 1 200 tablettes solaires et bourses d’excellence pour filles lauréates.',
      indicateurCle: '38/50 laboratoires installés'
    },
    {
      id: 'ACT-09',
      titre: 'Parrainage d’Excellence & Mentorat d’Étudiants de l’Extérieur',
      acteurResponsable: 'Amicales des Universitaires Nigériens de la Diaspora',
      niveauActeur: 'DIASPORA_NIGERIENNE',
      categorie: 'FONCTIONNELLE',
      entite: 'Réseau Diaspora Pro-Niger',
      progressionPct: 95,
      statut: 'TERMINE',
      dateEcheance: '2026-09-30',
      beneficiairesEstimes: 1500,
      descriptionDetaillee: 'Jumelage individuel entre 400 lycéens nigériens scientifiques et des ingénieurs/chercheurs de la diaspora.',
      indicateurCle: '400 mentorats actifs avec visioconférence'
    }
  ]);

  // Filtrage des activités
  const filteredActivites = useMemo(() => {
    return activites.filter(act => {
      if (selectedNiveau !== 'TOUS' && act.niveauActeur !== selectedNiveau) return false;
      if (selectedCategorie !== 'TOUS' && act.categorie !== selectedCategorie) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mTitle = act.titre.toLowerCase().includes(q);
        const mResp = act.acteurResponsable.toLowerCase().includes(q);
        const mEnt = act.entite.toLowerCase().includes(q);
        if (!mTitle && !mResp && !mEnt) return false;
      }
      return true;
    });
  }, [activites, selectedNiveau, selectedCategorie, searchQuery]);

  // Synthèse des indicateurs globaux avec protections anti-division par zéro
  const kpis = useMemo(() => {
    const total = activites.length;
    const terminees = activites.filter(a => a.statut === 'TERMINE').length;
    const enCours = activites.filter(a => a.statut === 'EN_COURS').length;
    const alertes = activites.filter(a => a.statut === 'ALERTE').length;
    const tauxGlobal = total > 0 ? Math.round(activites.reduce((acc, c) => acc + c.progressionPct, 0) / total) : 0;
    const impactTotal = activites.reduce((acc, c) => acc + (c.impactBudgetaireFcfa || 0), 0);
    const beneficiairesTotal = activites.reduce((acc, c) => acc + (c.beneficiairesEstimes || 0), 0);

    return { total, terminees, enCours, alertes, tauxGlobal, impactTotal, beneficiairesTotal };
  }, [activites]);

  // Filtrage des DREN
  const filteredDrenList = useMemo(() => {
    if (selectedDrenRegion === 'TOUTES') return drenData;
    return drenData.filter(d => d.region.toLowerCase() === selectedDrenRegion.toLowerCase());
  }, [drenData, selectedDrenRegion]);

  // Export PDF Certifié aux normes MEN (moteur ministerialPdfExport)
  const handleExportRapportSecurise = () => {
    try {
      const signataireNom = `${safeUser.prenom || 'Cabinet'} ${safeUser.nom || 'Ministère'}`.trim();
      const signataireTitre = `${safeUser.roleLibelle || 'Cabinet du Ministre'} · Ministère de l'Éducation Nationale`;

      MinisterialPdfExportService.exportTableToPdf({
        title: 'TABLEAU DE BORD EXÉCUTIF NATIONAL DES ACTIVITÉS MINISTÉRIELLES',
        subtitle: `Suivi consolidé des 9 chantiers prioritaires et de la chaîne déconcentrée (8 DRENs) · Taux d'avancement global : ${kpis.tauxGlobal}%`,
        category: 'RAPPORT EXÉCUTIF OFFICIEL MEN - CHANCELLERIE',
        referenceCode: `TBN-RAPPORT-${new Date().getFullYear()}-SG-001`,
        legalBase: "Décret N° 2021-349/PRN & Loi N° 98-12 d'Orientation du Système Éducatif Nigérien",
        themeColor: 'OCRE',
        columns: [
          { header: 'ACTIVITÉ / CHANTIER', key: 'titre', width: 2.5 },
          { header: 'RESPONSABLE', key: 'acteurResponsable', width: 1.8 },
          { header: 'NIVEAU', key: 'niveauActeur', width: 1.4, format: v => String(v).replace('_', ' ') },
          { header: 'AVANCEMENT', key: 'progressionPct', align: 'right', width: 1.2, format: v => `${v}%` },
          { header: 'STATUT', key: 'statut', width: 1.4 },
          { header: 'ÉCHÉANCE', key: 'dateEcheance', width: 1.2 }
        ],
        data: activites,
        metrics: [
          { label: 'Chantiers Actifs', value: kpis.total },
          { label: 'Taux Réalisation', value: `${kpis.tauxGlobal}%` },
          { label: 'Activités Clôturées', value: kpis.terminees },
          { label: 'Alertes / Retards', value: kpis.alertes }
        ],
        notes: [
          'Document certifié conforme émis sous l’autorité du Secrétariat Général du Ministère.',
          'Intègre la chaîne déconcentrée des 8 DREN, la participation citoyenne des COGES et les réseaux de partenaires.',
          'Traçabilité garantie par horodatage cryptographique WORM 50 ans conforme à la Loi 2017-28.'
        ],
        includeSeal: true,
        includeSignature: true,
        signataireAutorite: signataireNom,
        signataireTitre: signataireTitre,
        filename: `TBN_RAPPORT_MINISTERIEL_${new Date().toISOString().split('T')[0]}`
      });

      showToast('Rapport PDF certifié conforme aux normes MEN avec Sceau d’État généré avec succès !');
    } catch (err: any) {
      console.error('Erreur export PDF Tableau de Bord National:', err);
      showToast('Erreur lors de la génération PDF du rapport officiel.');
    }
  };

  // Action Cabinet : Valider un arbitrage
  const handleValiderArbitrage = (id: string) => {
    showToast(`Arbitrage officiel ${id} visé et consigné dans le registre WORM du Cabinet.`);
  };

  // Action DREN : Émettre une alerte de proximité
  const handleDeclencherAlerteDren = (region: string) => {
    showToast(`Alerte territoriale remontée pour la région de ${region} vers la Cellule de Crise.`);
  };

  return (
    <div className="space-y-3.5">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="TABLEAU_DE_BORD_NATIONAL"
        currentUser={safeUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Tableau de Bord National (Cabinet, DREN, Société Civile & Diaspora)"
      />

      {/* Bandeau d'Audit & Conformité Contextuelle */}
      <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl p-3 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            auditReport.isCompliant ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700' : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700'
          }`}>
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Profil Actif : <strong>{safeUser.roleLibelle}</strong> (Niveau {safeUser.niveau})
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                auditReport.roleCategory === 'CABINET' ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-900 dark:text-purple-200 border border-purple-300 dark:border-purple-500/40' :
                auditReport.roleCategory === 'DREN' ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-900 dark:text-blue-200 border border-blue-300 dark:border-blue-500/40' :
                auditReport.roleCategory === 'SOCIETE_CIVILE' ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-500/40' :
                'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-500/40'
              }`}>
                Périmètre : {auditReport.roleCategory}
              </span>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-600 font-semibold">
                Région : {safeUser.region || 'National'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
              Permissions RBAC injectées · Organigramme complet des 23 niveaux interconnecté sans rupture
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
          <button
            onClick={() => setIsAuditModalOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 transition-all shadow-xs cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Diagnostiquer Permissions RBAC</span>
          </button>
        </div>
      </div>

      {/* En-tête officiel du Tableau de Bord National */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 font-mono">
                ORGANIGRAMME · CAB / SG / DREN / SOCIÉTÉ CIVILE / DIASPORA
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                SYNTHÈSE EXÉCUTIVE RÉPUBLICAINE
              </span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight flex items-center gap-2.5"
              style={{ textWrap: 'balance' }}
            >
              <Globe2 className="w-7 h-7 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>Tableau de Bord National des Activités Ministérielles</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5 max-w-4xl leading-relaxed">
              Supervision holistique des activités opérationnelles, fonctionnelles et techniques de l’ensemble des acteurs ministériels : Cabinet du Ministre, Directions Régionales (DREN), Société Civile (COGES/ONG) et Réseaux de la Diaspora.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsAuditModalOpen(true)}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
              title="Vérifier la conformité de l'injection des permissions et données organisationnelles"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Audit Contexte & RBAC</span>
            </button>

            <button
              onClick={handleExportRapportSecurise}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90 active:scale-95"
              style={{ backgroundColor: '#0D8738' }}
              title="Générer le rapport PDF officiel certifié conforme aux normes du Ministère de l'Éducation Nationale (Décret N° 2021-349/PRN)"
            >
              <FileText className="w-4 h-4 text-emerald-200" />
              <span>Rapport PDF Certifié MEN</span>
              <span className="inline-flex items-center h-2.5 w-4 rounded-xs overflow-hidden border border-white/40 ml-0.5">
                <span className="w-1/3 h-full bg-[#E05A10]" />
                <span className="w-1/3 h-full bg-white" />
                <span className="w-1/3 h-full bg-[#0D8738]" />
              </span>
            </button>

            <GlobalTableExportButton
              variant="full"
              filename="SIGEA_TABLEAU_DE_BORD_ACTIVITES_NATIONALES"
              title="Tableau de Bord National des Activités et Chantiers Stratégiques MEN Niger"
              data={filteredActivites.map(act => ({
                'Identifiant': act.id,
                'Titre du Chantier': act.titre,
                'Entité Pilote': act.entite,
                'Catégorie': act.categorie,
                'Niveau Acteur': act.niveauActeur,
                'Acteur Responsable': act.acteurResponsable,
                'Statut': act.statut,
                'Avancement (%)': act.progressionPct,
                'Indicateur Clé': act.indicateurCle,
                'Échéance': act.dateEcheance,
                'Budget Estimé': act.impactBudgetaireFcfa ? `${act.impactBudgetaireFcfa.toLocaleString('fr-FR')} FCFA` : 'N/A',
                'Bénéficiaires Estimés': act.beneficiairesEstimes ? act.beneficiairesEstimes.toLocaleString('fr-FR') : 'N/A'
              }))}
            />

            <button
              onClick={() => {
                window.print();
                showToast('Impression de la synthèse exécutive nationale...');
              }}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Imprimer Synthèse</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés consolidés */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2.5 mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Taux d'Avancement Global</span>
            <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5 flex items-center justify-between tabular-nums">
              <span>{kpis.tauxGlobal}%</span>
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5 block">
              Feuille de route en bonne voie
            </span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 block">Chantiers Achevés</span>
            <div className="text-lg font-black text-emerald-900 dark:text-emerald-100 mt-0.5 flex items-center justify-between tabular-nums">
              <span>{kpis.terminees} / {kpis.total}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium mt-0.5 block">
              100% conformes aux jalons
            </span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
            <span className="text-[11px] font-bold text-blue-800 dark:text-blue-300 block">8 Régions DREN</span>
            <div className="text-lg font-black text-blue-900 dark:text-blue-100 mt-0.5 flex items-center justify-between tabular-nums">
              <span>36 ICEP</span>
              <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-[10px] text-blue-700 dark:text-blue-300 font-medium mt-0.5 block">
              Déconcentration territoriale
            </span>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
            <span className="text-[11px] font-bold text-purple-800 dark:text-purple-300 block">Apport Diaspora (HCNE)</span>
            <div className="text-lg font-black text-purple-900 dark:text-purple-100 mt-0.5 flex items-center justify-between tabular-nums">
              <span>350 M FCFA</span>
              <HeartHandshake className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-[10px] text-purple-700 dark:text-purple-300 font-medium mt-0.5 block">
              50 Labos solaires &amp; bourses
            </span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 col-span-2 lg:col-span-1">
            <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 block">Société Civile (COGES)</span>
            <div className="text-lg font-black text-amber-900 dark:text-amber-100 mt-0.5 flex items-center justify-between tabular-nums">
              <span>1 240 Comités</span>
              <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <span className="text-[10px] text-amber-700 dark:text-amber-300 font-medium mt-0.5 block">
              185k repas cantines PAM
            </span>
          </div>
        </div>
      </div>

      {/* Toast de notification */}
      {toastMessage && (
        <div className="p-3 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Barre d'onglets compacte et structurée (tous visibles sans glissement horizontal) */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xs">
        <button
          onClick={() => setActiveTab('VUE_CONSOLIDEE')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shrink-0 tabular-nums ${
            activeTab === 'VUE_CONSOLIDEE'
              ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>1. Vue Consolidée ({filteredActivites.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CABINET')}
          className={`px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeTab === 'CABINET'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/40'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
          title={hasCabinetAccess ? 'Visa Cabinet Actif' : 'Consultation Cabinet & SG'}
        >
          <Briefcase className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          <span>2. Cabinet &amp; SG</span>
        </button>

        <button
          onClick={() => setActiveTab('DECISION_STRATEGIQUE')}
          className={`px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeTab === 'DECISION_STRATEGIQUE'
              ? 'border-amber-600 text-amber-800 dark:text-amber-300 bg-amber-50/50 dark:bg-amber-950/40'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>3. Décision Stratégique</span>
        </button>

        <button
          onClick={() => setActiveTab('DREN')}
          className={`px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeTab === 'DREN'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/40'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>4. 8 DREN &amp; Régions</span>
        </button>

        <button
          onClick={() => setActiveTab('SOCIETE_CIVILE')}
          className={`px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeTab === 'SOCIETE_CIVILE'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/40'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>5. Société Civile &amp; COGES</span>
        </button>

        <button
          onClick={() => setActiveTab('DIASPORA')}
          className={`px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeTab === 'DIASPORA'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/40'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Globe2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>6. Diaspora HCNE</span>
        </button>

        <button
          onClick={() => setActiveTab('ORGANIGRAMME_FLUX')}
          className={`px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeTab === 'ORGANIGRAMME_FLUX'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/40'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>7. Matrice Décisionnelle</span>
        </button>

        <button
          onClick={() => setActiveTab('QUALITE_INTERMODULES')}
          className={`px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-all cursor-pointer shrink-0 tabular-nums ${
            activeTab === 'QUALITE_INTERMODULES'
              ? 'border-amber-600 text-amber-800 dark:text-amber-300 bg-amber-50/60 dark:bg-amber-950/40'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>
            8. Qualité Inter-Modules ({CrossModuleAnalyticsService.getGlobalObservatorySnapshot().indiceQualiteServiceGlobal}%)
          </span>
        </button>

        <button
          onClick={() => setActiveTab('SUIVI_EVALUATION_ETENDU')}
          className={`px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeTab === 'SUIVI_EVALUATION_ETENDU'
              ? 'border-indigo-600 text-indigo-800 dark:text-indigo-300 bg-indigo-50/60 dark:bg-indigo-950/40'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>9. S&amp;E &amp; 5 Niveaux</span>
        </button>
      </div>

      {/* --- ONGLET 1: VUE CONSOLIDÉE DES ACTIVITÉS --- */}
      {activeTab === 'VUE_CONSOLIDEE' && (
        <div className="space-y-4">
          <GlobalPerformanceIndexCard
            currentUser={safeUser}
            onNavigateToModule={onNavigateToModule}
            compact
          />
          <PredictiveAlertSystem
            currentUser={safeUser}
            onNavigateToModule={onNavigateToModule}
          />
          {/* Filtres de recherche */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Rechercher une activité, un acteur responsable ou une entité..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <select
                  value={selectedNiveau}
                  onChange={(e) => setSelectedNiveau(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                >
                  <option value="TOUS">Tous Niveaux d'Acteurs</option>
                  <option value="DECISIONNEL_CABINET">Cabinet & Secrétariat Général</option>
                  <option value="CENTRAL_DIRECTIONS">Directions Générales Centrales</option>
                  <option value="DECONCENTRE_DREN">DREN & Inspections Déconcentrées</option>
                  <option value="SOCIETE_CIVILE">Société Civile & COGES</option>
                  <option value="DIASPORA_NIGERIENNE">Diaspora Nigérienne</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedCategorie}
                  onChange={(e) => setSelectedCategorie(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                >
                  <option value="TOUS">Toutes Catégories</option>
                  <option value="OPERATIONNELLE">Opérationnelle (Terrain / Rentrée)</option>
                  <option value="FONCTIONNELLE">Fonctionnelle (Réglementaire / RH)</option>
                  <option value="TECHNIQUE">Technique (SIGEA / Solaire)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Visualisation Recharts : Courbes d'évolution des effectifs scolaires par région sur les 5 dernières années */}
          <EvolutionEffectifs5AnsRecharts />

          {/* Section Assistant Pilotage : Recommandations proactives basées sur les tendances des modules */}
          <AssistantPilotageNational />

          {/* Visualisation Recharts : Évolution Historique du Taux de Scolarisation par Genre (3 Dernières Années) */}
          <GraphiqueEvolutionScolarisationGenre />

          {/* Grille des activités */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredActivites.map((act) => (
              <div
                key={act.id}
                className="bg-white rounded-xl border border-slate-200 p-4.5 shadow-xs hover:border-emerald-400 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      {act.id} · {act.entite}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      act.statut === 'TERMINE' ? 'bg-emerald-100 text-emerald-800' :
                      act.statut === 'EN_COURS' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {act.statut}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 leading-tight">
                    {act.titre}
                  </h3>

                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div>Responsable : <strong className="text-slate-800">{act.acteurResponsable}</strong></div>
                    <div>Indicateur : <span className="text-emerald-700 font-semibold">{act.indicateurCle}</span></div>
                  </div>

                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {act.descriptionDetaillee}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Progression</span>
                    <span className="font-mono font-bold text-slate-800">{act.progressionPct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all"
                      style={{ width: `${act.progressionPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                    <span>Échéance : {act.dateEcheance}</span>
                    <span className="capitalize">{act.categorie.toLowerCase()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2: CABINET MINISTÉRIEL & SECRÉTARIAT GÉNÉRAL --- */}
      {activeTab === 'CABINET' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 rounded-2xl p-6 text-white border border-purple-800/40 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-400/30">
                  Palier I · Arbitrage Stratégique & Décisions Souveraines
                </span>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-purple-400" />
                  Cabinet du Ministre & Secrétariat Général
                </h2>
                <p className="text-xs text-purple-200/80 max-w-2xl">
                  Supervision des 16 réformes stratégiques LOSEN, ordonnancement LOLF, validation des actes réglementaires et cadrage budgétaire du secteur éducatif.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleValiderArbitrage('ARB-2026-GLOBAL')}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Viser les Arbitrages en Attente</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-purple-800/40 text-xs">
              <div className="p-3 rounded-xl bg-black/30 border border-white/10">
                <span className="text-purple-300 text-[11px] block">Cadrage Budgétaire Cabinet</span>
                <div className="text-xl font-black text-white mt-0.5">45 000 000 FCFA</div>
                <span className="text-[10px] text-purple-200/70">Ordonnancement LOLF</span>
              </div>
              <div className="p-3 rounded-xl bg-black/30 border border-white/10">
                <span className="text-purple-300 text-[11px] block">Réformes Prioritaires</span>
                <div className="text-xl font-black text-white mt-0.5">14 / 16 Validées</div>
                <span className="text-[10px] text-emerald-400">92% de réalisation</span>
              </div>
              <div className="p-3 rounded-xl bg-black/30 border border-white/10">
                <span className="text-purple-300 text-[11px] block">Visas en Attente</span>
                <div className="text-xl font-black text-amber-400 mt-0.5">{cabinetData.visasEnAttente} Actes</div>
                <span className="text-[10px] text-purple-200/70">Parapheur électronique WORM</span>
              </div>
              <div className="p-3 rounded-xl bg-black/30 border border-white/10">
                <span className="text-purple-300 text-[11px] block">Signataire Mandaté</span>
                <div className="text-sm font-bold text-white truncate mt-1">{cabinetData.signataireOfficiel}</div>
                <span className="text-[10px] text-purple-200/70 truncate block">{safeUser.roleLibelle}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-700" />
                Tableau des Arbitrages & Décisions Régaliennes 2026
              </span>
              <span className="text-xs text-slate-500">Traçabilité souveraine garantie</span>
            </h3>

            <div className="divide-y divide-slate-100">
              {cabinetData.arbitrages2026.map((arb) => (
                <div key={arb.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-500">{arb.id}</span>
                      <h4 className="font-bold text-slate-900">{arb.titre}</h4>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        arb.statut === 'VALIDE' || arb.statut === 'CLOTURE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {arb.statut}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-3">
                      <span>Portée : <strong>{arb.impact}</strong></span>
                      <span>Échéance officielle : {arb.echeance}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => handleValiderArbitrage(arb.id)}
                      className="px-3 py-1.5 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Viser l'Acte</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 3: SUPPORT À LA DÉCISION STRATÉGIQUE (PRÉSIDENCE & CABINETS) --- */}
      {activeTab === 'DECISION_STRATEGIQUE' && (
        <StrategicDecisionSupport
          currentUser={safeUser}
          defaultMode={safeUser.niveau === 1 ? 'PRESIDENTIAL' : 'MINISTERIAL'}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* --- ONGLET 4: DREN & INSPECTIONS DÉCONCENTRÉES --- */}
      {activeTab === 'DREN' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4.5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-700" />
                Chaîne Déconcentrée : Les 8 Directions Régionales (DREN) & 36 ICEP
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Suivi de la rentrée scolaire, consolidation des indicateurs d'effectifs et d'infrastructures basés sur le SIG.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleGenererRapportConsolidePdf(selectedDrenRegion)}
                disabled={isGeneratingPdf}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer border border-emerald-800"
                title="Générer et télécharger la fiche PDF récapitulative des indicateurs d'effectifs et d'infrastructures basés sur les données du SIG"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isGeneratingPdf ? 'Génération PDF...' : `Générer Rapport Consolidé (${selectedDrenRegion === 'TOUTES' ? 'National' : selectedDrenRegion})`}</span>
              </button>

              <span className="text-xs font-bold text-slate-600 ml-2">Filtrer Région :</span>
              <select
                value={selectedDrenRegion}
                onChange={(e) => setSelectedDrenRegion(e.target.value)}
                className="p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden font-bold"
              >
                <option value="TOUTES">Toutes les 8 Régions</option>
                {drenData.map(d => (
                  <option key={d.region} value={d.region}>{d.region}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Sous-navigation DREN : Reporting Consolidé vs Vue Cartes */}
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50/80 px-3 pt-2 rounded-t-lg">
            <button
              onClick={() => setDrenSubView('REPORTING_CONSOLIDE')}
              className={`px-3 py-2 text-xs font-bold rounded-t-md transition-all flex items-center gap-1.5 border-b-2 cursor-pointer ${
                drenSubView === 'REPORTING_CONSOLIDE'
                  ? 'border-blue-600 text-blue-800 bg-white shadow-2xs'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Reporting Consolidé DREN & Workflow Fiches PDF</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] bg-blue-100 text-blue-800 font-bold">
                Officiel
              </span>
            </button>

            <button
              onClick={() => setDrenSubView('CARTES')}
              className={`px-3 py-2 text-xs font-bold rounded-t-md transition-all flex items-center gap-1.5 border-b-2 cursor-pointer ${
                drenSubView === 'CARTES'
                  ? 'border-blue-600 text-blue-800 bg-white shadow-2xs'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-slate-600" />
              <span>Vue Synthétique par Carte Régionale ({filteredDrenList.length})</span>
            </button>
          </div>

          {drenSubView === 'REPORTING_CONSOLIDE' ? (
            <ModuleReportingDREN
              currentUser={safeUser}
              selectedRegionProp={selectedDrenRegion}
              onNavigateToModule={onNavigateToModule}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredDrenList.map((d) => (
                <div
                  key={d.region}
                  className="bg-white rounded-xl border border-slate-200 p-4.5 shadow-xs hover:border-blue-400 transition flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black bg-blue-100 text-blue-900 uppercase">
                        DREN {d.region}
                      </span>
                      <span className="text-xs font-bold text-emerald-700">
                        {d.tauxAvancementRentrée}% Rentrée
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-800">
                      Directeur : <span className="font-semibold text-slate-600">{d.drentNom}</span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Inspections (ICEP) :</span>
                        <strong className="text-slate-800">{d.icepTotal} circonscriptions</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Salles en Dur :</span>
                        <strong className="text-slate-800">{d.classesEnDur} répertoriées</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Cantines PAM Actives :</span>
                        <strong className="text-amber-700 font-bold">{d.cantinesActives} écoles</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      onClick={() => handleDeclencherAlerteDren(d.region)}
                      className="text-[11px] font-bold text-rose-700 hover:text-rose-900 flex items-center gap-1 cursor-pointer"
                    >
                      <AlertTriangle className="w-3 h-3 text-rose-600" />
                      <span>Alerter DREN</span>
                    </button>

                    <button
                      onClick={() => handleGenererRapportConsolidePdf(d.region)}
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
                      title="Télécharger la fiche PDF récapitulative"
                    >
                      <Download className="w-3 h-3" />
                      <span>Fiche PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* --- ONGLET 4: SOCIÉTÉ CIVILE & COGES --- */}
      {activeTab === 'SOCIETE_CIVILE' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-700" />
                Réseau National des COGES (Comités de Gestion des Établissements)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Les COGES constituent le maillon démocratique local de gouvernance de proximité au Niger. Ils administrent les cantines scolaires, co-gèrent les budgets d’entretien des salles et veillent à l'assiduité des maîtres dans plus de 18 000 écoles primaires et collèges.
              </p>

              <div className="space-y-2.5 pt-2 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-0.5">1. Cantines Scolaires d’Urgence ({societeCivileData.cantinesGerees} rations) :</span>
                  Coordination quotidienne avec le PAM et les groupements maraîchers locaux pour nourrir 185 000 élèves ruraux à 750 Kcal/repas.
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-0.5">2. Vigilance & Sécurité Périscolaire :</span>
                  Alerte précoce en liaison avec les chefs de village lors des montées des eaux du fleuve ou de menaces sécuritaires.
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-0.5">3. Mobilisation des Filles à l’École ({societeCivileData.tauxMaintienFillesRurales}% maintien) :</span>
                  Campagnes de sensibilisation pour le maintien des jeunes filles au cycle secondaire dans les zones rurales.
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-700" />
                Syndicats & Associations Partenaires
              </h3>
              <div className="space-y-3 text-xs">
                {[
                  { nom: 'SNEN (Syndicat National des Enseignants du Niger)', role: 'Dialogue social, suivi des statuts de titularisation et formation continue', statut: 'Partenariat Actif' },
                  { nom: 'SYNAPET (Syndicat des Professeurs de l’Enseignement Technique)', role: 'Adéquation formation-emploi et ateliers pratiques', statut: 'Partenariat Actif' },
                  { nom: 'Fédération des APE (Associations de Parents d’Élèves)', role: 'Contrôle citoyen et médiation scolaire républicaine', statut: 'Partenariat Actif' },
                  { nom: 'FENAPEN (Fédération Nationale des APE du Niger)', role: 'Soutien aux cantines communautaires et vigilance citoyenne', statut: 'Partenariat Actif' }
                ].map((s, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                    <div>
                      <span className="font-bold text-slate-800 block">{s.nom}</span>
                      <span className="text-[11px] text-slate-600">{s.role}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                      {s.statut}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 5: ACTIONS DE LA DIASPORA NIGERIENNE --- */}
      {activeTab === 'DIASPORA' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-emerald-700" />
                Contributions Stratégiques des Nigériens de l'Extérieur (Diaspora HCNE)
              </h3>
              <span className="text-xs text-slate-500">
                Pactes d'investissement solidaire, bourses d'études et dotations technologiques · Portefeuille : {diasporaData.portefeuilleTotalFcfa.toLocaleString()} FCFA
              </span>
            </div>
            <button
              onClick={() => showToast('Appel à projets Diaspora 2026 ouvert via la plateforme consulaire !')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Soumettre une Initiative Diaspora</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {[
              { pays: 'France & Europe', projet: `${diasporaData.laboratoiresObjectif} Laboratoires Numériques Solaires`, montant: '180 000 000 FCFA', beneficiaires: '14 000 lycéens', contact: 'HCNE Section France / Amicale Polytechnique' },
              { pays: 'Côte d’Ivoire & CEDEAO', projet: `${diasporaData.boursesFillesAttribuees} Bourses d’Excellence Filles`, montant: '95 000 000 FCFA', beneficiaires: '650 lauréates', contact: 'Collectif des Opérateurs Nigériens d’Abidjan' },
              { pays: 'États-Unis & Canada', projet: `${diasporaData.mentoratsActifsSTEM} Mentorats Scientifiques STEM & Anglais`, montant: '75 000 000 FCFA', beneficiaires: '1 200 étudiants', contact: 'Association des Nigériens en Amérique du Nord' }
            ].map((d, i) => (
              <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{d.pays}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Vérifié
                    </span>
                  </div>
                  <h4 className="font-semibold text-emerald-800">{d.projet}</h4>
                  <div className="text-[11px] text-slate-600">
                    <div>Montant : <strong className="text-slate-800">{d.montant}</strong></div>
                    <div>Bénéficiaires : {d.beneficiaires}</div>
                    <div className="text-[10px] text-slate-500 mt-1">Point focal : {d.contact}</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Validation MEN</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Conventionné
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 6: MATRICE DÉCISIONNELLE PAR NIVEAU --- */}
      {activeTab === 'ORGANIGRAMME_FLUX' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-700" />
            Matrice Décisionnelle et Flux Hiérarchiques de l’Organigramme Républicain
          </h3>

          <div className="space-y-3 text-xs">
            {[
              { palier: 'Niveau I : Souveraineté & Arbitrage Stratégique', acteurs: 'Présidence, Primature, Cabinet du Ministre, Secrétariat Général', prerogative: 'Fixation des orientations nationales, signature des décrets et ordonnancement LOLF', statut: '100% Opérationnel' },
              { palier: 'Niveau II : Conception & Régulation Centrale', acteurs: 'DGE, DFPC, DEXCO, DIES, DGRH, DRFM, DSI', prerogative: 'Élaboration des programmes, gestion des carrières, allocation budgétaire et normes', statut: '100% Opérationnel' },
              { palier: 'Niveau III : Pilotage Régional & Déconcentré', acteurs: '8 DREN (Directions Régionales), 36 ICEP, Écoles Normales (ENI)', prerogative: 'Déploiement territorial, inspections pédagogiques, examens régionaux et gestion des crises', statut: '100% Opérationnel' },
              { palier: 'Niveau IV : Établissements & Communautés Scolaires', acteurs: 'Directeurs, Censeurs, Enseignants, COGES/CGDES, Délégués élèves', prerogative: 'Dispensation des cours, assiduité, vie scolaire et animation de la démocratie participative', statut: '100% Opérationnel' }
            ].map((p, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <span className="font-bold text-slate-900 block">{p.palier}</span>
                  <div className="text-[11px] text-slate-600">Acteurs clés : <strong className="text-slate-800">{p.acteurs}</strong></div>
                  <p className="text-[11px] text-slate-500">{p.prerogative}</p>
                </div>
                <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 shrink-0 font-mono">
                  {p.statut}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 8: QUALITÉ DE SERVICE & FIABILITÉ INTER-MODULES --- */}
      {activeTab === 'QUALITE_INTERMODULES' && (
        <CrossModuleQualityObservatory
          currentUser={safeUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* --- ONGLET 9: SUIVI-ÉVALUATION, ANTICIPATION & INDICATEURS ÉTENDUS 5 NIVEAUX --- */}
      {activeTab === 'SUIVI_EVALUATION_ETENDU' && (
        <OperationsAnticipationConsole
          currentUser={safeUser}
          activeModuleId="TABLEAU_DE_BORD_NATIONAL"
          initialTab="SUIVI_EVALUATION"
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* Modal d'Audit Automatisé du Contexte & Permissions RBAC */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-bold text-slate-900">
                  Audit Automatisé du Contexte & Permissions RBAC
                </h3>
              </div>
              <button
                onClick={() => setIsAuditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <AuditTableauDeBordNationalScript
              currentUser={safeUser}
              onNavigateToModule={onNavigateToModule}
            />

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsAuditModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
