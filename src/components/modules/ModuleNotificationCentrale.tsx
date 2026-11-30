// Module Notification Centrale - SIGEA Niger
// Agrégation unifiée et intelligente de toutes les alertes ministérielles (RH, Finances, Scolaire, Crises, Infrastructures)
// Gestion par niveau de criticité, acquittement horodaté, historique lu/non-lu et règles de routage personnalisées

import React, { useState, useMemo } from 'react';
import {
  Bell,
  BellRing,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  Check,
  CheckCheck,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  Send,
  Users,
  Building2,
  DollarSign,
  GraduationCap,
  Briefcase,
  Radio,
  Sliders,
  Eye,
  EyeOff,
  Trash2,
  Sparkles,
  Download,
  Share2,
  Settings2,
  RefreshCw,
  FolderSync
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import {
  UserNotificationPreferencesService,
  UserNotificationFilterPreferences
} from '../../services/userNotificationPreferencesService';

export type NiveauCriticite = 'CRITIQUE' | 'URGENT' | 'ATTENTION' | 'INFORMATIF';
export type DomaineAlerte = 'RH_CARRIERE' | 'FINANCES_BUDGET' | 'SCOLARITE_PEDAGOGIE' | 'CRISES_SECURITE' | 'CANTINES_VIVRES' | 'NUMERIQUE_INFRA';

export interface AlerteCentrale {
  id: string;
  titre: string;
  description: string;
  domaine: DomaineAlerte;
  criticite: NiveauCriticite;
  sourceModuleId: ActiveModuleId;
  sourceSubModuleId?: string;
  sourceLabel: string;
  etablissementOuEntite: string;
  region: string;
  dateEmission: string;
  estLue: boolean;
  estAcquittee: boolean;
  acquittePar?: string;
  dateAcquittement?: string;
  actionRequise: string;
}

interface ModuleNotificationCentraleProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleNotificationCentrale: React.FC<ModuleNotificationCentraleProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();
  const [userNotifPrefs, setUserNotifPrefs] = useState<UserNotificationFilterPreferences>(() =>
    UserNotificationPreferencesService.getPreferences(currentUser.id)
  );
  const [bypassUserPrefs, setBypassUserPrefs] = useState(false);

  React.useEffect(() => {
    setUserNotifPrefs(UserNotificationPreferencesService.getPreferences(currentUser.id));
    return UserNotificationPreferencesService.subscribe(() => {
      setUserNotifPrefs(UserNotificationPreferencesService.getPreferences(currentUser.id));
    });
  }, [currentUser.id]);

  // Liste des alertes agrégées
  const [alertes, setAlertes] = useState<AlerteCentrale[]>([
    {
      id: 'ALT-2026-001',
      titre: 'Alerte Crue Fleuve Niger - Risque d\'inondation sur 3 écoles',
      description: 'Montée des eaux du fleuve Niger à Tillabéri (niveau d\'alerte orange dépassé). Évacuation préventive préconisée pour l’école primaire Tillabéri 1 et CES Fluvial.',
      domaine: 'CRISES_SECURITE',
      criticite: 'CRITIQUE',
      sourceModuleId: 'CRISES_URGENCE',
      sourceSubModuleId: 'cri_veille',
      sourceLabel: 'Cellule de Crise & Urgences',
      etablissementOuEntite: 'Inspection Tillabéri Fluvial',
      region: 'Tillabéri',
      dateEmission: 'Il y a 18 min',
      estLue: false,
      estAcquittee: false,
      actionRequise: 'Valider l\'activation du Plan de Continuité Pédagogique et relocalisation ETA.'
    },
    {
      id: 'ALT-2026-002',
      titre: 'Rupture imminente de vivres PAM dans 4 cantines scolaires',
      description: 'Stock de céréales fortifiées (mil/sorgho) et huile vitaminée inférieur à 4 jours de ration dans les cantines du département de Dakoro.',
      domaine: 'CANTINES_VIVRES',
      criticite: 'CRITIQUE',
      sourceModuleId: 'CANTINES_NUTRITION',
      sourceSubModuleId: 'can_stocks',
      sourceLabel: 'Cantines & Nutrition Scolaire',
      etablissementOuEntite: 'Circonscription Scolaire Dakoro',
      region: 'Maradi',
      dateEmission: 'Il y a 45 min',
      estLue: false,
      estAcquittee: false,
      actionRequise: 'Déclencher la commande d\'urgence auprès de l\'entrepôt PAM Maradi.'
    },
    {
      id: 'ALT-2026-003',
      titre: 'Départ de 5 enseignants sans suppléance déclarée',
      description: 'Congés maternité et maladie non pourvus au Lycée Dan Baskoré. 180 élèves en classe de Terminale sans professeur de Mathématiques.',
      domaine: 'RH_CARRIERE',
      criticite: 'URGENT',
      sourceModuleId: 'STAFF_ETABLISSEMENT',
      sourceSubModuleId: 'stf_remplacements',
      sourceLabel: 'Direction des Ressources Humaines',
      etablissementOuEntite: 'Lycée Dan Baskoré',
      region: 'Maradi',
      dateEmission: 'Il y a 2 heures',
      estLue: true,
      estAcquittee: false,
      actionRequise: 'Affecter 2 vacataires ou titulaires suppléants depuis le Vivier de Talents.'
    },
    {
      id: 'ALT-2026-004',
      titre: 'Panne d\'onduleur solaire et coupure Wi-Fi sur salle numérique',
      description: 'La salle de classe numérique et le serveur Kolibri hors service suite à une surtension sur les batteries solaires.',
      domaine: 'NUMERIQUE_INFRA',
      criticite: 'URGENT',
      sourceModuleId: 'WORKSPACE',
      sourceSubModuleId: 'trans_tickets',
      sourceLabel: 'Transition Numérique / DIES',
      etablissementOuEntite: 'CES Téra',
      region: 'Tillabéri',
      dateEmission: 'Il y a 3 heures',
      estLue: true,
      estAcquittee: true,
      acquittePar: 'Technicien DREN Tillabéri',
      dateAcquittement: 'Aujourd\'hui à 10:15',
      actionRequise: 'Remplacement fusible et réarmement kit solaire effectué.'
    },
    {
      id: 'ALT-2026-005',
      titre: 'Bons d\'engagement budgétaire en attente de visa DRFM',
      description: '8 bons de réquisition de tables-bancs pour un montant total de 14 500 000 FCFA en attente de signature depuis plus de 72 heures.',
      domaine: 'FINANCES_BUDGET',
      criticite: 'ATTENTION',
      sourceModuleId: 'FINANCES_MATERIEL',
      sourceSubModuleId: 'fin_mandats',
      sourceLabel: 'Direction des Ressources Financières',
      etablissementOuEntite: 'DREN Zinder',
      region: 'Zinder',
      dateEmission: 'Hier à 16:30',
      estLue: true,
      estAcquittee: false,
      actionRequise: 'Apposer le visa dématérialisé dans le parapheur électronique.'
    },
    {
      id: 'ALT-2026-006',
      titre: 'Pic d\'absentéisme anormal en 3ème (Suspicion Paludisme)',
      description: 'Taux d\'absence supérieur à 22% sur les classes de 3ème suite aux pluies récentes. Signalement transmis au poste de santé local.',
      domaine: 'SCOLARITE_PEDAGOGIE',
      criticite: 'ATTENTION',
      sourceModuleId: 'ASSIDUITE_DECROCHAGE',
      sourceSubModuleId: 'ass_pointage',
      sourceLabel: 'Assiduité & Décrochage',
      etablissementOuEntite: 'Collège Rural de Konni',
      region: 'Tahoua',
      dateEmission: 'Hier à 11:00',
      estLue: false,
      estAcquittee: false,
      actionRequise: 'Distribuer kits TDR paludisme et organiser désinfection des salles.'
    },
    {
      id: 'ALT-2026-007',
      titre: 'Publication de la Circulaire Ministérielle n° 004/2026',
      description: 'Nouvelles directives relatives à la tenue des conseils de discipline et aux comités d\'hygiène scolaire dans les internats de filles.',
      domaine: 'SCOLARITE_PEDAGOGIE',
      criticite: 'INFORMATIF',
      sourceModuleId: 'TEXTES_JURIDIQUES',
      sourceSubModuleId: 'jur_circulaires',
      sourceLabel: 'Secrétariat Général du MEN',
      etablissementOuEntite: 'Toutes Académies & Établissements',
      region: 'Nationale',
      dateEmission: '02/02/2026',
      estLue: true,
      estAcquittee: true,
      acquittePar: 'Direction des Enseignements',
      dateAcquittement: '02/02/2026 à 14:00',
      actionRequise: 'Prise d\'acte et diffusion aux directeurs d\'écoles.'
    }
  ]);

  // Filtres
  const [filterCriticite, setFilterCriticite] = useState<string>('TOUS');
  const [filterDomaine, setFilterDomaine] = useState<string>('TOUS');
  const [filterStatutLecture, setFilterStatutLecture] = useState<'TOUS' | 'NON_LUES' | 'LUES'>('TOUS');
  const [filterAcquittement, setFilterAcquittement] = useState<'TOUS' | 'A_TRAITER' | 'ACQUITTEES'>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'FLUX_DIRECT' | 'REGLES_FILTRAGE' | 'ANALYTIQUE'>('FLUX_DIRECT');

  // Règles de filtrage personnalisées (ex: profil chef d'établissement)
  const [filterRules, setFilterRules] = useState([
    { id: 'R1', nom: 'Priorité Sécurité & Inondations', actif: true, condition: 'CRITIQUE & CRISES_SECURITE' },
    { id: 'R2', nom: 'Ruptures Alimentaires & Vivres PAM', actif: true, condition: 'CRITIQUE & CANTINES_VIVRES' },
    { id: 'R3', nom: 'Déficit Enseignants Supérieur à 48h', actif: true, condition: 'URGENT & RH_CARRIERE' },
    { id: 'R4', nom: 'Notifications Purement Administratives', actif: false, condition: 'INFORMATIF' }
  ]);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Statistiques d'alertes
  const stats = useMemo(() => {
    const total = alertes.length;
    const nonLues = alertes.filter(a => !a.estLue).length;
    const aTraiter = alertes.filter(a => !a.estAcquittee).length;
    const critiques = alertes.filter(a => a.criticite === 'CRITIQUE').length;
    const urgentes = alertes.filter(a => a.criticite === 'URGENT').length;
    return { total, nonLues, aTraiter, critiques, urgentes };
  }, [alertes]);

  // Filtrage combiné
  const alertesFiltrees = useMemo(() => {
    return alertes.filter(a => {
      const matchCrit = filterCriticite === 'TOUS' || a.criticite === filterCriticite;
      const matchDom = filterDomaine === 'TOUS' || a.domaine === filterDomaine;
      const matchLue =
        filterStatutLecture === 'TOUS' ||
        (filterStatutLecture === 'NON_LUES' && !a.estLue) ||
        (filterStatutLecture === 'LUES' && a.estLue);
      const matchAcquitte =
        filterAcquittement === 'TOUS' ||
        (filterAcquittement === 'A_TRAITER' && !a.estAcquittee) ||
        (filterAcquittement === 'ACQUITTEES' && a.estAcquittee);
      const matchQuery =
        searchQuery === '' ||
        a.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.etablissementOuEntite.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.region.toLowerCase().includes(searchQuery.toLowerCase());

      const matchPrefs =
        bypassUserPrefs ||
        UserNotificationPreferencesService.matchesCentralAlert(
          a.sourceModuleId,
          a.criticite,
          a.estLue,
          userNotifPrefs
        );

      return matchPrefs && matchCrit && matchDom && matchLue && matchAcquitte && matchQuery;
    });
  }, [alertes, filterCriticite, filterDomaine, filterStatutLecture, filterAcquittement, searchQuery, userNotifPrefs, bypassUserPrefs]);

  // Actions
  const handleMarkAsRead = (id: string) => {
    setAlertes(prev => prev.map(a => (a.id === id ? { ...a, estLue: true } : a)));
  };

  const handleAcquitter = (id: string) => {
    const userNom = `${currentUser.prenom} ${currentUser.nom}`.trim() || 'Autorité de Supervision';
    setAlertes(prev =>
      prev.map(a =>
        a.id === id
          ? {
              ...a,
              estLue: true,
              estAcquittee: true,
              acquittePar: userNom,
              dateAcquittement: `Le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`
            }
          : a
      )
    );
    showToast(`Alerte acquittée et archivée avec horodatage probant.`);
  };

  const handleToutMarquerLu = () => {
    setAlertes(prev => prev.map(a => ({ ...a, estLue: true })));
    showToast('Toutes les alertes ont été marquées comme lues.');
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="WORKSPACE"
        currentUser={currentUser}
        activeSubMenuLabel="Notification Centrale & Alertes Unifiées"
        onNavigateToModule={onNavigateToModule}
      />

      {UserNotificationPreferencesService.isActiveFiltering(userNotifPrefs) && (
        <div className="px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-900 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>
              Filtrage personnel de réduction de charge cognitive actif ({bypassUserPrefs ? 'vue complète temporaire' : 'filtré selon vos paramètres utilisateur'}).
            </span>
          </span>
          <button
            type="button"
            onClick={() => setBypassUserPrefs(v => !v)}
            className="font-bold text-emerald-800 dark:text-emerald-300 hover:underline cursor-pointer whitespace-nowrap"
          >
            {bypassUserPrefs ? 'Réappliquer mes préférences' : 'Afficher tout temporairement'}
          </button>
        </div>
      )}

      {/* En-tête */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <BellRing className="w-3.5 h-3.5 text-rose-300 animate-pulse" />
                Centre d'Agrégation des Alertes Nationales (CAAN)
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Multi-Modules SIGEA Niger
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Notification Centrale & Tour de Contrôle Républicaine
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Agrégation unifiée en temps réel de toutes les alertes de gestion opérationnelle : urgences climatiques, ruptures de stocks de cantines PAM, déficits d'enseignants RH, pannes d'équipements numériques et visas budgétaires bloqués.
            </p>
          </div>

          {/* KPI alertes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Alertes Critiques</div>
              <div className="text-2xl font-black text-rose-300 tabular-nums">{stats.critiques}</div>
              <div className="text-[10px] text-white/90 font-medium">Intervention immédiate</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Urgentes</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">{stats.urgentes}</div>
              <div className="text-[10px] text-white/90 font-medium">&lt; 24h</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Non Lues</div>
              <div className="text-2xl font-black text-white tabular-nums">{stats.nonLues}</div>
              <div className="text-[10px] text-white/90 font-medium">À consulter</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">À Acquitter</div>
              <div className="text-2xl font-black text-white tabular-nums">{stats.aTraiter}</div>
              <div className="text-[10px] text-white/90 font-medium">Visa requis</div>
            </div>
          </div>
        </div>

        {/* Boutons d'onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('FLUX_DIRECT')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'FLUX_DIRECT'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Flux des Alertes en Direct</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-mono">
              {alertes.filter(a => !a.estAcquittee).length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('REGLES_FILTRAGE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'REGLES_FILTRAGE'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Règles de Regroupement Intelligent</span>
          </button>

          <button
            onClick={() => setActiveTab('ANALYTIQUE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'ANALYTIQUE'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Tableau d'Acquittement & Conformité</span>
          </button>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      {activeTab === 'FLUX_DIRECT' && (
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative min-w-[240px] flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filtrer par intitulé, établissement, région..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-500 font-medium">Criticité :</span>
              <select
                value={filterCriticite}
                onChange={e => setFilterCriticite(e.target.value)}
                className="py-1.5 px-2 text-xs border border-slate-200 rounded-lg bg-slate-50 font-semibold"
              >
                <option value="TOUS">Toutes criticités</option>
                <option value="CRITIQUE">Critique uniquement</option>
                <option value="URGENT">Urgente</option>
                <option value="ATTENTION">Attention</option>
                <option value="INFORMATIF">Informatif</option>
              </select>
            </div>

            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-500 font-medium">Domaine :</span>
              <select
                value={filterDomaine}
                onChange={e => setFilterDomaine(e.target.value)}
                className="py-1.5 px-2 text-xs border border-slate-200 rounded-lg bg-slate-50"
              >
                <option value="TOUS">Tous domaines</option>
                <option value="CRISES_SECURITE">Crises & Sécurité</option>
                <option value="CANTINES_VIVRES">Cantines & PAM</option>
                <option value="RH_CARRIERE">Ressources Humaines</option>
                <option value="FINANCES_BUDGET">Finances & DRFM</option>
                <option value="NUMERIQUE_INFRA">Numérique & DIES</option>
                <option value="SCOLARITE_PEDAGOGIE">Scolarité & Pédagogie</option>
              </select>
            </div>

            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-500 font-medium">Statut :</span>
              <select
                value={filterStatutLecture}
                onChange={e => setFilterStatutLecture(e.target.value as any)}
                className="py-1.5 px-2 text-xs border border-slate-200 rounded-lg bg-slate-50"
              >
                <option value="TOUS">Lues & Non lues</option>
                <option value="NON_LUES">Non lues uniquement</option>
                <option value="LUES">Lues</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToutMarquerLu}
              className="px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 rounded-lg font-medium flex items-center gap-1 cursor-pointer border border-slate-200"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Tout marquer lu</span>
            </button>
            <button
              onClick={() => showToast('Historique des alertes exporté en CSV certifié.')}
              className="px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 rounded-lg font-medium flex items-center gap-1 cursor-pointer border border-slate-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exporter CSV</span>
            </button>
          </div>
        </div>
      )}

      {/* ONGLET 1 : FLUX DIRECT DES ALERTES */}
      {activeTab === 'FLUX_DIRECT' && (
        <div className="space-y-3">
          {alertesFiltrees.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-800">Aucune alerte correspondant à vos critères</div>
              <div className="text-xs text-slate-500 mt-1">Tous les indicateurs sont actuellement sous contrôle opérationnel.</div>
            </div>
          ) : (
            alertesFiltrees.map(alerte => (
              <div
                key={alerte.id}
                onClick={() => handleMarkAsRead(alerte.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  !alerte.estLue
                    ? 'bg-amber-50/40 border-amber-300 shadow-xs ring-1 ring-amber-200'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          alerte.criticite === 'CRITIQUE'
                            ? 'bg-rose-600 text-white animate-pulse'
                            : alerte.criticite === 'URGENT'
                            ? 'bg-amber-600 text-white'
                            : alerte.criticite === 'ATTENTION'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {alerte.criticite === 'CRITIQUE' ? (
                          <AlertOctagon className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        {alerte.criticite}
                      </span>

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {alerte.sourceLabel}
                      </span>

                      <span className="text-[10px] font-medium text-slate-500">
                        {alerte.etablissementOuEntite} ({alerte.region})
                      </span>

                      <span className="text-[10px] text-slate-400 font-mono ml-auto">
                        {alerte.dateEmission}
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      {!alerte.estLue && <span className="w-2 h-2 rounded-full bg-amber-500"></span>}
                      {alerte.titre}
                    </h4>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {alerte.description}
                    </p>

                    <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-xs text-slate-800 flex items-center gap-2 mt-2">
                      <span className="font-bold text-amber-700 text-[11px] shrink-0">Action Recommandée :</span>
                      <span className="text-[11px]">{alerte.actionRequise}</span>
                    </div>
                  </div>

                  {/* Actions d'alerte */}
                  <div className="flex flex-col sm:flex-row md:flex-col items-end gap-2 shrink-0 pt-2 md:pt-0">
                    {onNavigateToModule && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          onNavigateToModule(alerte.sourceModuleId, alerte.sourceSubModuleId);
                        }}
                        className="px-3 py-1.5 text-xs bg-slate-900 hover:bg-black text-white rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <span>Ouvrir Module</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}

                    {!alerte.estAcquittee ? (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleAcquitter(alerte.id);
                        }}
                        className="px-3 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Acquitter l'Alerte</span>
                      </button>
                    ) : (
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Acquittée
                        </span>
                        <div className="text-[9px] text-slate-400 mt-0.5">{alerte.acquittePar}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ONGLET 2 : RÈGLES DE REGROUPEMENT */}
      {activeTab === 'REGLES_FILTRAGE' && (
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
            <span className="font-bold">Filtrage Intelligent Dédié par Profil :</span> Vous pouvez activer ou désactiver les règles d'acheminement des alertes pour votre tableau de bord et vos notifications SMS. Par exemple, un chef d'établissement peut prioriser les alertes de sécurité immédiates et filtrer les flux administratifs généraux.
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {filterRules.map(rule => (
              <div key={rule.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <div className="font-bold text-sm text-slate-900">{rule.nom}</div>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">Condition : {rule.condition}</div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    rule.actif ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {rule.actif ? 'Actif' : 'Désactivé'}
                  </span>
                  <button
                    onClick={() => {
                      setFilterRules(prev =>
                        prev.map(r => (r.id === rule.id ? { ...r, actif: !r.actif } : r))
                      );
                      showToast(`Règle "${rule.nom}" mise à jour.`);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer"
                  >
                    Basculer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 3 : TABLEAU D'ACQUITTEMENT */}
      {activeTab === 'ANALYTIQUE' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-600" />
              Registre Légal d'Acquittement & Auditabilité des Alertes
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Toutes les alertes acquittées par les directeurs régionaux et le cabinet ministériel font l'objet d'un archivage probant conformément aux dispositions du décret sur la gouvernance numérique de l'administration scolaire.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-600 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2">Identifiant</th>
                    <th className="px-3 py-2">Intitulé</th>
                    <th className="px-3 py-2">Criticité</th>
                    <th className="px-3 py-2">Statut</th>
                    <th className="px-3 py-2">Acquitté par</th>
                    <th className="px-3 py-2">Date / Heure</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {alertes.map(a => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono text-[10px]">{a.id}</td>
                      <td className="px-3 py-2 font-medium">{a.titre}</td>
                      <td className="px-3 py-2">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          a.criticite === 'CRITIQUE' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {a.criticite}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        {a.estAcquittee ? (
                          <span className="text-emerald-700 font-semibold text-[10px]">Acquittée</span>
                        ) : (
                          <span className="text-amber-700 font-semibold text-[10px]">En instance</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-600">{a.acquittePar || '—'}</td>
                      <td className="px-3 py-2 text-slate-400 text-[10px]">{a.dateAcquittement || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
