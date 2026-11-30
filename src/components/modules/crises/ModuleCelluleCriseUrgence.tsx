import React, { useState, useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  Radio,
  MapPin,
  Users,
  School,
  FileText,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Send,
  Building,
  HeartHandshake,
  Download,
  Flame,
  CloudRain,
  Share2,
  Lock,
  Compass,
  Layers,
  ArrowRight
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  CriseUrgenceService,
  EtablissementZoneRisque,
  PlanContinuiteDegradee,
  EleveDeplaceInterne,
  IncidentSecuritaireAlerte,
  StatutEtablissementSecurite,
  NiveauRisqueSecuritaire,
  CanalContinuite
} from '../../../services/criseUrgenceService';

interface ModuleCelluleCriseUrgenceProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleCelluleCriseUrgence: React.FC<ModuleCelluleCriseUrgenceProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'CARTOGRAPHIE' | 'CONTINUITE' | 'DEPLACES' | 'ALERTES' | 'TABLEAU_BORD'>('CARTOGRAPHIE');
  const [statistiques, setStatistiques] = useState(CriseUrgenceService.getStatistiquesSynthese());
  const [etablissements, setEtablissements] = useState<EtablissementZoneRisque[]>([]);
  const [plans, setPlans] = useState<PlanContinuiteDegradee[]>([]);
  const [deplaces, setDeplaces] = useState<EleveDeplaceInterne[]>([]);
  const [incidents, setIncidents] = useState<IncidentSecuritaireAlerte[]>([]);

  // Filtres
  const [regionFilter, setRegionFilter] = useState('TOUTES');
  const [risqueFilter, setRisqueFilter] = useState('TOUS');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modales
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showDeplaceModal, setShowDeplaceModal] = useState(false);
  const [selectedEtabPourStatut, setSelectedEtabPourStatut] = useState<EtablissementZoneRisque | null>(null);

  // Formulaire Incident
  const [formIncident, setFormIncident] = useState({
    region: 'Tillabéri',
    commune: 'Banibangou',
    villageEtablissement: 'École Primaire Tiloa',
    typeIncident: 'MENACE_DIRECTE' as IncidentSecuritaireAlerte['typeIncident'],
    gravite: 'EXTREME' as IncidentSecuritaireAlerte['gravite'],
    victimesSignalees: 0,
    personnelEvacue: true,
    actionsPrises: 'Évacuation immédiate vers le centre urbain sous escorte FDS et basculement radio scolaire.'
  });

  // Formulaire Plan Continuité
  const [formPlan, setFormPlan] = useState({
    codeCirconscription: 'CIR-TIL-04',
    region: 'Tillabéri',
    cycle: 'Primaire & Collège',
    arreteNumero: 'Arrêté N° 0088/MEN/SG/2026',
    dateActivation: new Date().toISOString().substring(0, 10),
    ecolesConcernees: 15,
    elevesCouverts: 3800,
    canauxPrincipaux: ['RADIO_SCOLAIRE', 'LIVRETS_PAPIER'] as CanalContinuite[],
    frequenceRadioORTN: 'FM 93.5 MHz Tillabéri',
    nombreLivretsDistribues: 4500,
    tablettesKolibriDeployees: 120,
    relaisCommunautairesFormes: 40,
    statut: 'ACTIF' as const,
    responsableCellule: currentUser.nom
  });

  // Formulaire Élève Déplacé
  const [formDeplace, setFormDeplace] = useState({
    nomPrenom: '',
    sexe: 'F' as 'M' | 'F',
    age: 10,
    classe: 'CM1',
    cycle: 'PRIMAIRE' as const,
    regionOrigine: 'Tillabéri',
    ecoleOrigineFermee: 'École Tabalak',
    regionAccueil: 'Tillabéri',
    ecoleAccueilActuelle: 'ETA Ouallam',
    isETA: true,
    dateArrivee: new Date().toISOString().substring(0, 10),
    soutienPsychosocial: 'RECU' as const,
    kitScolaireUNICEF: true,
    cantineUrgencePAM: true,
    statutScolarisation: 'REGULIER' as const,
    nomTuteurRefugie: '',
    contactUrgence: '+227 '
  });

  // Formulaire changement statut école
  const [formChangementStatut, setFormChangementStatut] = useState({
    nouveauStatut: 'RELOCALISE_ETA' as StatutEtablissementSecurite,
    siteRelocalisation: '',
    observation: ''
  });

  const rechargerDonnees = () => {
    setStatistiques(CriseUrgenceService.getStatistiquesSynthese());
    setEtablissements(CriseUrgenceService.getEtablissements());
    setPlans(CriseUrgenceService.getPlansContinuite());
    setDeplaces(CriseUrgenceService.getElevesDeplaces());
    setIncidents(CriseUrgenceService.getIncidents());
  };

  useEffect(() => {
    rechargerDonnees();
    const unsub = CriseUrgenceService.subscribe(() => {
      rechargerDonnees();
    });
    return () => unsub();
  }, []);

  // Synchronisation avec les sous-menus
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('carto') || activeSubModule.includes('veille')) {
      setActiveTab('CARTOGRAPHIE');
    } else if (activeSubModule.includes('continuite') || activeSubModule.includes('eta')) {
      setActiveTab('CONTINUITE');
    } else if (activeSubModule.includes('deplace')) {
      setActiveTab('DEPLACES');
    } else if (activeSubModule.includes('alerte') || activeSubModule.includes('urgence')) {
      setActiveTab('ALERTES');
    }
  }, [activeSubModule]);

  const afficherToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtrage des établissements
  const etablissementsFiltres = useMemo(() => {
    return etablissements.filter(e => {
      const matchRegion = regionFilter === 'TOUTES' || e.region === regionFilter;
      const matchRisque = risqueFilter === 'TOUS' || e.niveauRisque === risqueFilter;
      const matchSearch =
        searchTerm === '' ||
        e.nomEtablissement.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.commune.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.codeEtablissement.toLowerCase().includes(searchTerm.toLowerCase());
      return matchRegion && matchRisque && matchSearch;
    });
  }, [etablissements, regionFilter, risqueFilter, searchTerm]);

  // Actions
  const handleDeclarerIncident = (e: React.FormEvent) => {
    e.preventDefault();
    CriseUrgenceService.declarerIncident(
      {
        ...formIncident,
        statutAlerte: 'DIFFUSEE_CABINET',
        signalePar: `${currentUser.nom} (${currentUser.role})`
      },
      currentUser.nom
    );
    setShowIncidentModal(false);
    afficherToast(`Alerte sécuritaire ${formIncident.typeIncident} transmise en temps réel au Cabinet du Ministre.`);
  };

  const handleActiverPlan = (e: React.FormEvent) => {
    e.preventDefault();
    CriseUrgenceService.activerNouveauPlan(formPlan, currentUser.nom);
    setShowPlanModal(false);
    afficherToast(`Plan de continuité en mode dégradé activé avec succès (${formPlan.arreteNumero}).`);
  };

  const handleInscrireDeplace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDeplace.nomPrenom.trim()) return;
    CriseUrgenceService.inscrireEleveDeplace(formDeplace, currentUser.nom);
    setShowDeplaceModal(false);
    setFormDeplace({ ...formDeplace, nomPrenom: '', nomTuteurRefugie: '' });
    afficherToast(`Élève déplacé interne enregistré avec dotation kit UNICEF et cantine PAM.`);
  };

  const handleModifierStatutEtablissement = () => {
    if (!selectedEtabPourStatut) return;
    CriseUrgenceService.updateStatutEtablissement(
      selectedEtabPourStatut.id,
      formChangementStatut.nouveauStatut,
      formChangementStatut.siteRelocalisation,
      currentUser.nom,
      formChangementStatut.observation
    );
    setSelectedEtabPourStatut(null);
    afficherToast(`Statut de ${selectedEtabPourStatut.nomEtablissement} actualisé avec succès.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-rose-500 flex items-center space-x-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* HEADER OFFICIEL */}
      <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-amber-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-cover opacity-10 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-rose-200 text-xs font-semibold tracking-wider uppercase mb-1">
              <span className="bg-rose-950/60 px-2.5 py-0.5 rounded-full border border-rose-400/30">
                RÉPUBLIQUE DU NIGER • MEN
              </span>
              <span>Arrêté N° 0117/MEN Titre VII • Standards INEE</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-amber-300" />
              Cellule de Crise et Urgence Éducative (CCUE)
            </h1>
            <p className="text-rose-100 text-sm mt-1 max-w-2xl">
              Dispositif national de veille sécuritaire, cartographie des écoles en zones de risque, continuité pédagogique en mode dégradé (radio, livrets, Kolibri) et prise en charge des élèves déplacés internes (EDI).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowIncidentModal(true)}
              className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg border border-rose-300/30 flex items-center space-x-2 transition cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Alerte Incident Sécuritaire</span>
            </button>
            <button
              onClick={() => setShowPlanModal(true)}
              className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow transition cursor-pointer flex items-center space-x-2"
            >
              <Radio className="w-4 h-4" />
              <span>Nouveau Plan Dégradé</span>
            </button>
            <button
              onClick={() => setShowDeplaceModal(true)}
              className="bg-white/10 hover:bg-white/20 text-white font-medium px-4 py-2.5 rounded-xl border border-white/20 backdrop-blur-sm transition cursor-pointer flex items-center space-x-2"
            >
              <Users className="w-4 h-4" />
              <span>Inscrire Élève PDI</span>
            </button>
          </div>
        </div>

        {/* BAROMÈTRE EN TEMPS RÉEL */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-rose-700/50">
          <div className="bg-rose-950/40 rounded-xl p-3 border border-rose-600/30">
            <span className="text-xs text-rose-300 block">Écoles Sous Risque</span>
            <span className="text-xl font-black text-white">{statistiques.totalEcolesRecensees}</span>
            <span className="text-[11px] text-rose-200 block mt-0.5">recensées SIGEA</span>
          </div>
          <div className="bg-rose-950/40 rounded-xl p-3 border border-rose-600/30">
            <span className="text-xs text-rose-300 block">Écoles Fermées</span>
            <span className="text-xl font-black text-amber-300">{statistiques.ecolesFermees}</span>
            <span className="text-[11px] text-rose-200 block mt-0.5">inaccessibles</span>
          </div>
          <div className="bg-rose-950/40 rounded-xl p-3 border border-rose-600/30">
            <span className="text-xs text-rose-300 block">Sites Relocalisés (ETA)</span>
            <span className="text-xl font-black text-emerald-300">{statistiques.ecolesRelocaliseesETA}</span>
            <span className="text-[11px] text-rose-200 block mt-0.5">tentes & abris actifs</span>
          </div>
          <div className="bg-rose-950/40 rounded-xl p-3 border border-rose-600/30">
            <span className="text-xs text-rose-300 block">Élèves Impactés</span>
            <span className="text-xl font-black text-white">{statistiques.totalElevesImpactes.toLocaleString()}</span>
            <span className="text-[11px] text-rose-200 block mt-0.5">{statistiques.totalFillesImpactees.toLocaleString()} filles</span>
          </div>
          <div className="bg-rose-950/40 rounded-xl p-3 border border-rose-600/30">
            <span className="text-xs text-rose-300 block">Continuité Pédagogique</span>
            <span className="text-xl font-black text-emerald-300">{statistiques.tauxCouvertureContinuite}%</span>
            <span className="text-[11px] text-rose-200 block mt-0.5">mode dégradé actif</span>
          </div>
          <div className="bg-rose-950/40 rounded-xl p-3 border border-rose-600/30">
            <span className="text-xs text-rose-300 block">Élèves PDI Réinsérés</span>
            <span className="text-xl font-black text-cyan-300">{statistiques.totalDeplacesEnregistres}</span>
            <span className="text-[11px] text-rose-200 block mt-0.5">{statistiques.deplacesAvecCantine} cantines PAM</span>
          </div>
        </div>
      </div>

      {/* NAVIGATION ONGLETS */}
      <div className="flex flex-wrap border-b border-gray-200 bg-white rounded-t-xl px-4 py-1.5 gap-y-1 shadow-sm ">
        <button
          onClick={() => setActiveTab('CARTOGRAPHIE')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'CARTOGRAPHIE'
              ? 'border-rose-600 text-rose-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>1. Cartographie Écoles & Zones d'Insécurité</span>
          <span className="bg-rose-100 text-rose-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {etablissements.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('CONTINUITE')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'CONTINUITE'
              ? 'border-rose-600 text-rose-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>2. Continuité Pédagogique en Mode Dégradé</span>
          <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {plans.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('DEPLACES')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'DEPLACES'
              ? 'border-rose-600 text-rose-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>3. Suivi des Élèves Déplacés Internes (EDI/PDI)</span>
          <span className="bg-cyan-100 text-cyan-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {deplaces.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('ALERTES')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'ALERTES'
              ? 'border-rose-600 text-rose-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>4. Alertes Sécuritaires & Incidents ESU</span>
          <span className="bg-rose-100 text-rose-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {incidents.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('TABLEAU_BORD')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'TABLEAU_BORD'
              ? 'border-rose-600 text-rose-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>5. Tableau de Bord National & Rapport 360</span>
        </button>
      </div>

      {/* CONTENU ONGLETS */}

      {/* --- ONGLET 1 : CARTOGRAPHIE DES ÉTABLISSEMENTS EN ZONE DE RISQUE --- */}
      {activeTab === 'CARTOGRAPHIE' && (
        <div className="space-y-6">
          {/* Barre de contrôle des filtres */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher école, commune..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-gray-500">Région:</span>
                <select
                  value={regionFilter}
                  onChange={e => setRegionFilter(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                >
                  <option value="TOUTES">Toutes les régions</option>
                  <option value="Tillabéri">Tillabéri</option>
                  <option value="Diffa">Diffa</option>
                  <option value="Tahoua">Tahoua</option>
                  <option value="Maradi">Maradi</option>
                  <option value="Niamey">Niamey</option>
                  <option value="Dosso">Dosso</option>
                  <option value="Zinder">Zinder</option>
                  <option value="Agadez">Agadez</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-gray-500">Risque:</span>
                <select
                  value={risqueFilter}
                  onChange={e => setRisqueFilter(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                >
                  <option value="TOUS">Tous les niveaux</option>
                  <option value="CRITIQUE">Zone Rouge (Critique)</option>
                  <option value="ELEVE">Zone Orange (Élevé)</option>
                  <option value="MODERE">Zone Jaune (Modéré)</option>
                </select>
              </div>
            </div>

            <div className="text-xs text-gray-500 font-medium">
              Affichage de <strong className="text-gray-900">{etablissementsFiltres.length}</strong> établissements cartographiés
            </div>
          </div>

          {/* CARTE VISUELLE DU NIGER & COORDONNÉES */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-rose-950 text-white p-6 rounded-2xl shadow-lg border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Compass className="w-6 h-6 text-amber-400" />
                <div>
                  <h3 className="font-bold text-lg">Cartographie Nationale des Risques Sécuritaires & Climat</h3>
                  <p className="text-xs text-slate-300">
                    Projection SIGEA géoréférencée • Points chauds Tillabéri (Liptako-Gourma), Bassin du Lac Tchad (Diffa) et Frontière Sud (Maradi)
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <span className="inline-flex items-center gap-1.5 bg-rose-900/60 text-rose-300 px-2.5 py-1 rounded-full border border-rose-500/40">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" /> Zone Critique
                </span>
                <span className="inline-flex items-center gap-1.5 bg-amber-900/60 text-amber-300 px-2.5 py-1 rounded-full border border-amber-500/40">
                  <span className="w-2 h-2 rounded-full bg-amber-500" /> Zone Élevée
                </span>
                <span className="inline-flex items-center gap-1.5 bg-emerald-900/60 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/40">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> ETA Actif
                </span>
              </div>
            </div>

            {/* Représentation stylisée des zones d'alerte régionales */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
              <div className="bg-slate-800/80 p-4 rounded-xl border border-rose-500/40 hover:border-rose-400 transition">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-amber-300 text-sm">Zone 1 : Tillabéri Nord-Ouest</span>
                  <span className="text-[10px] bg-rose-600 text-white font-extrabold px-2 py-0.5 rounded">CRITIQUE</span>
                </div>
                <p className="text-xs text-slate-300">Abala, Filingué, Ouallam, Banibangou, Ayerou</p>
                <div className="mt-3 flex justify-between text-xs text-slate-400 border-t border-slate-700 pt-2">
                  <span>Écoles fermées: <strong>18</strong></span>
                  <span>Élèves impactés: <strong>3 450</strong></span>
                </div>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-xl border border-rose-500/40 hover:border-rose-400 transition">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-amber-300 text-sm">Zone 2 : Diffa & Lac Tchad</span>
                  <span className="text-[10px] bg-rose-600 text-white font-extrabold px-2 py-0.5 rounded">CRITIQUE</span>
                </div>
                <p className="text-xs text-slate-300">Bosso, N'Guigmi, Gueskérou, Diffa Commune</p>
                <div className="mt-3 flex justify-between text-xs text-slate-400 border-t border-slate-700 pt-2">
                  <span>Écoles fermées: <strong>12</strong></span>
                  <span>Élèves impactés: <strong>2 890</strong></span>
                </div>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-xl border border-amber-500/40 hover:border-amber-400 transition">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-amber-300 text-sm">Zone 3 : Tahoua Nord & Tillia</span>
                  <span className="text-[10px] bg-amber-600 text-white font-extrabold px-2 py-0.5 rounded">ÉLEVÉ</span>
                </div>
                <p className="text-xs text-slate-300">Tillia, Tassara, Tchintabaraden, Abalak</p>
                <div className="mt-3 flex justify-between text-xs text-slate-400 border-t border-slate-700 pt-2">
                  <span>Écoles escortées: <strong>8</strong></span>
                  <span>Élèves impactés: <strong>1 720</strong></span>
                </div>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-xl border border-amber-500/40 hover:border-amber-400 transition">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-amber-300 text-sm">Zone 4 : Maradi Frontière Sud</span>
                  <span className="text-[10px] bg-amber-600 text-white font-extrabold px-2 py-0.5 rounded">MODÉRÉ</span>
                </div>
                <p className="text-xs text-slate-300">Madarounfa, Dan-Issa, Guidan-Roumdji</p>
                <div className="mt-3 flex justify-between text-xs text-slate-400 border-t border-slate-700 pt-2">
                  <span>Sous surveillance: <strong>6</strong></span>
                  <span>Élèves impactés: <strong>1 140</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* TABLEAU DES ÉTABLISSEMENTS */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-800 text-base flex items-center gap-2">
                <School className="w-5 h-5 text-rose-600" />
                Répertoire des Établissements en Situation de Risque ou Crise
              </h3>
              <span className="text-xs text-gray-500 font-medium">
                Conforme aux directives du Conseil National de Sécurité et du MEN
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700 font-semibold text-xs uppercase border-b border-gray-200">
                  <tr>
                    <th className="p-3">Établissement & Commune</th>
                    <th className="p-3">Région</th>
                    <th className="p-3">Risque</th>
                    <th className="p-3">Statut Actuel</th>
                    <th className="p-3">Effectifs (Filles)</th>
                    <th className="p-3">Continuité Active</th>
                    <th className="p-3">Taux Couv.</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {etablissementsFiltres.map(etab => {
                    const isFerme = etab.statut === 'FERME_INSECURITE';
                    const isETA = etab.statut === 'RELOCALISE_ETA';
                    const isEscort = etab.statut === 'OUVERT_SOUS_ESCORT';

                    return (
                      <tr key={etab.id} className="hover:bg-rose-50/40 transition">
                        <td className="p-3">
                          <div className="font-bold text-gray-900">{etab.nomEtablissement}</div>
                          <div className="text-xs text-gray-500">
                            {etab.codeEtablissement} • {etab.commune} ({etab.departement})
                          </div>
                          {etab.siteRelocalisation && (
                            <div className="text-xs text-emerald-700 font-medium mt-0.5 flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> Relocalisé: {etab.siteRelocalisation}
                            </div>
                          )}
                        </td>
                        <td className="p-3 font-medium text-gray-700">{etab.region}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                              etab.niveauRisque === 'CRITIQUE'
                                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                : etab.niveauRisque === 'ELEVE'
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                            }`}
                          >
                            <AlertTriangle className="w-3 h-3" />
                            {etab.niveauRisque}
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              isFerme
                                ? 'bg-red-100 text-red-800'
                                : isETA
                                ? 'bg-emerald-100 text-emerald-800'
                                : isEscort
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {isFerme && 'Fermé (Insécurité)'}
                            {isETA && 'Relocalisé en ETA'}
                            {isEscort && 'Ouvert sous escorte'}
                            {!isFerme && !isETA && !isEscort && 'Ouvert'}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-gray-900">
                          {etab.effectifTotal}
                          <span className="text-xs text-gray-500 font-normal block">({etab.effectifFilles} filles)</span>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {etab.canalContinuiteActif.map(c => (
                              <span key={c} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border">
                                {c === 'RADIO_SCOLAIRE' && 'Radio FM'}
                                {c === 'LIVRETS_PAPIER' && 'Livrets'}
                                {c === 'KOLIBRI_SOLAIRE' && 'Kolibri'}
                                {c === 'CLASSES_MOBILES' && 'Classes Mobiles'}
                                {c === 'SMS_RELAIS' && 'SMS'}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-emerald-600 h-2 rounded-full"
                                style={{ width: `${etab.tauxContinuiteEstime}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-gray-700">{etab.tauxContinuiteEstime}%</span>
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => {
                              setSelectedEtabPourStatut(etab);
                              setFormChangementStatut({
                                nouveauStatut: etab.statut,
                                siteRelocalisation: etab.siteRelocalisation || '',
                                observation: ''
                              });
                            }}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-bold px-3 py-1.5 rounded-lg transition"
                          >
                            Changer Statut
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 2 : CONTINUITÉ PÉDAGOGIQUE EN MODE DÉGRADÉ --- */}
      {activeTab === 'CONTINUITE' && (
        <div className="space-y-6">
          {/* CARTES DES MODES DE CONTINUITÉ DÉGRADÉS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-amber-500">
              <div className="flex items-center space-x-3 mb-2">
                <Radio className="w-6 h-6 text-amber-600" />
                <h4 className="font-bold text-gray-900">Radio Scolaire (ORTN)</h4>
              </div>
              <p className="text-xs text-gray-600">
                Diffusion quotidienne de cours fondamentaux (Français, Mathématiques, Sciences) sur les ondes nationales et 38 radios communautaires de proximité.
              </p>
              <div className="mt-3 text-xs text-amber-700 font-bold bg-amber-50 px-2.5 py-1.5 rounded">
                Couverture : 45 000 auditeurs-élèves
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500">
              <div className="flex items-center space-x-3 mb-2">
                <FileText className="w-6 h-6 text-blue-600" />
                <h4 className="font-bold text-gray-900">Livrets d'Auto-apprentissage</h4>
              </div>
              <p className="text-xs text-gray-600">
                Fascicules imprimés et guides d'exercices conçus avec l'INDRAP pour les zones sans connectivité électrique ni réseau téléphonique.
              </p>
              <div className="mt-3 text-xs text-blue-700 font-bold bg-blue-50 px-2.5 py-1.5 rounded">
                Distribués : 29 800 livrets homologués
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-emerald-500">
              <div className="flex items-center space-x-3 mb-2">
                <Layers className="w-6 h-6 text-emerald-600" />
                <h4 className="font-bold text-gray-900">Kolibri Solaire Hors-ligne</h4>
              </div>
              <p className="text-xs text-gray-600">
                Serveurs Raspberry Pi alimentés par micro-panneaux solaires et tablettes rugged chargées de contenus pédagogiques interactifs.
              </p>
              <div className="mt-3 text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1.5 rounded">
                Déployés : 680 kits autonomes
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-purple-500">
              <div className="flex items-center space-x-3 mb-2">
                <Users className="w-6 h-6 text-purple-600" />
                <h4 className="font-bold text-gray-900">Relais Communautaires</h4>
              </div>
              <p className="text-xs text-gray-600">
                Moniteurs et enseignants volontaires itinérants assurant le suivi des devoirs et l'appui psychosocial au sein des campements.
              </p>
              <div className="mt-3 text-xs text-purple-700 font-bold bg-purple-50 px-2.5 py-1.5 rounded">
                Actifs : 250 tuteurs de proximité
              </div>
            </div>
          </div>

          {/* LISTE DES PLANS OFFICIELS ARRÊTÉS */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="font-bold text-gray-800 text-base">
                  Plans de Continuité Pédagogique Actifs par Arrêté Ministériel
                </h3>
                <p className="text-xs text-gray-500">
                  Déclenchement certifié par le Secrétariat Général du MEN en coordination avec les DREN
                </p>
              </div>
              <button
                onClick={() => setShowPlanModal(true)}
                className="bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Nouveau Plan</span>
              </button>
            </div>

            <div className="divide-y divide-gray-200">
              {plans.map(p => (
                <div key={p.id} className="p-5 hover:bg-gray-50 transition flex flex-col lg:flex-row justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-gray-900 text-base">{p.arreteNumero}</span>
                      <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
                        {p.region} • {p.codeCirconscription}
                      </span>
                      <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                        {p.statut}
                      </span>
                    </div>
                    <div className="text-sm text-gray-700">
                      <strong>Cycles :</strong> {p.cycle} • <strong>Écoles couvertes :</strong> {p.ecolesConcernees} •{' '}
                      <strong>Élèves bénéficiaires :</strong> {p.elevesCouverts.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 flex flex-wrap gap-4 pt-1">
                      <span><strong>Fréquence Radio :</strong> {p.frequenceRadioORTN}</span>
                      <span><strong>Livrets distribués :</strong> {p.nombreLivretsDistribues}</span>
                      <span><strong>Tablettes Kolibri :</strong> {p.tablettesKolibriDeployees}</span>
                      <span><strong>Relais formés :</strong> {p.relaisCommunautairesFormes}</span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end min-w-[220px]">
                    <span className="text-xs text-gray-500">
                      Activé le: <strong>{p.dateActivation}</strong>
                    </span>
                    <div className="text-xs text-slate-600 font-medium">
                      Resp: {p.responsableCellule}
                    </div>
                    <button
                      onClick={() => afficherToast(`Génération du certificat officiel pour l'arrêté ${p.arreteNumero}...`)}
                      className="mt-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-3 py-1.5 rounded-lg border flex items-center space-x-1.5 transition"
                    >
                      <Download className="w-3.5 h-3.5 text-gray-600" />
                      <span>Télécharger Arrêté (.PDF)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 3 : SUIVI DES ÉLÈVES DÉPLACÉS INTERNES (EDI / PDI) --- */}
      {activeTab === 'DEPLACES' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-800 text-base">
                Registre National des Élèves Déplacés Internes (EDI) Réinsérés
              </h3>
              <p className="text-xs text-gray-500">
                Suivi nominatif individuel, dotation de kits scolaires d'urgence (UNICEF) et accès aux cantines de survie (PAM)
              </p>
            </div>
            <button
              onClick={() => setShowDeplaceModal(true)}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Inscrire un Élève Déplacé</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700 font-semibold text-xs uppercase border-b border-gray-200">
                  <tr>
                    <th className="p-3">Matricule & Identité</th>
                    <th className="p-3">Classe & Cycle</th>
                    <th className="p-3">Origine (École Fermée)</th>
                    <th className="p-3">Structure d'Accueil</th>
                    <th className="p-3">Appui Psychosocial</th>
                    <th className="p-3">Kits & Cantine</th>
                    <th className="p-3">Tuteur & Contact</th>
                    <th className="p-3 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {deplaces.map(d => (
                    <tr key={d.id} className="hover:bg-cyan-50/40 transition">
                      <td className="p-3">
                        <div className="font-bold text-gray-900">{d.nomPrenom}</div>
                        <div className="text-xs text-cyan-800 font-mono">{d.matriculeNational}</div>
                        <div className="text-xs text-gray-500">{d.sexe === 'F' ? 'Fille' : 'Garçon'} • {d.age} ans</div>
                      </td>
                      <td className="p-3 font-medium text-gray-800">
                        {d.classe}
                        <span className="text-xs text-gray-500 block">{d.cycle}</span>
                      </td>
                      <td className="p-3">
                        <div className="text-gray-900 font-medium">{d.ecoleOrigineFermee}</div>
                        <div className="text-xs text-rose-600 font-semibold">{d.regionOrigine}</div>
                      </td>
                      <td className="p-3">
                        <div className="text-gray-900 font-semibold">{d.ecoleAccueilActuelle}</div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            d.isETA ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {d.isETA ? 'Site ETA (Tente)' : 'École Hôte Régulière'}
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            d.soutienPsychosocial === 'RECU'
                              ? 'bg-emerald-100 text-emerald-800'
                              : d.soutienPsychosocial === 'EN_COURS'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {d.soutienPsychosocial}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-col gap-1 text-xs">
                          <span className={d.kitScolaireUNICEF ? 'text-emerald-700 font-medium' : 'text-gray-400'}>
                            {d.kitScolaireUNICEF ? '✓ Kit UNICEF reçu' : '✗ Kit en attente'}
                          </span>
                          <span className={d.cantineUrgencePAM ? 'text-amber-700 font-medium' : 'text-gray-400'}>
                            {d.cantineUrgencePAM ? '✓ Cantine PAM active' : '✗ Sans cantine'}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-xs">
                        <div className="font-semibold text-gray-800">{d.nomTuteurRefugie}</div>
                        <div className="text-gray-500">{d.contactUrgence}</div>
                      </td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs px-2.5 py-1 rounded-full font-bold">
                          {d.statutScolarisation}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 4 : ALERTES SÉCURITAIRES & INCIDENTS ESU --- */}
      {activeTab === 'ALERTES' && (
        <div className="space-y-6">
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="w-6 h-6 text-rose-600 animate-pulse" />
              <div>
                <h4 className="font-bold text-rose-900">Chaîne d'Alerte Précoce & Transmission Sécurisée</h4>
                <p className="text-xs text-rose-700">
                  Tout signalement saisi ici est horodaté et instantanément diffusé au Cabinet du Ministre, à la DEP et aux Forces de Défense et de Sécurité (FDS).
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowIncidentModal(true)}
              className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-4 py-2 rounded-lg transition"
            >
              Signaler un Incident Immédiat
            </button>
          </div>

          <div className="space-y-4">
            {incidents.map(inc => (
              <div
                key={inc.id}
                className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-rose-600 flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono font-bold text-rose-700">{inc.id}</span>
                    <span className="text-xs bg-rose-100 text-rose-800 font-extrabold px-2.5 py-0.5 rounded">
                      {inc.gravite}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded">
                      {inc.typeIncident.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <h4 className="font-bold text-gray-900 text-base">
                    {inc.villageEtablissement} ({inc.commune}, Région de {inc.region})
                  </h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <strong>Mesures d'urgence :</strong> {inc.actionsPrises}
                  </p>
                  <div className="text-xs text-gray-500">
                    Signalé par : <strong>{inc.signalePar}</strong> • Personnel évacué :{' '}
                    <strong>{inc.personnelEvacue ? 'OUI' : 'NON'}</strong>
                  </div>
                </div>

                <div className="flex flex-col justify-between items-end min-w-[200px]">
                  <span className="text-xs font-mono text-gray-500">{inc.dateHeure}</span>
                  <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-bold">
                    {inc.statutAlerte}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 5 : TABLEAU DE BORD NATIONAL & CONSOLIDATION RAPPORT 360 --- */}
      {activeTab === 'TABLEAU_BORD' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4 border-b pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">
                  Consolidation Nationale Éducation en Situation d'Urgence (ESU)
                </h3>
                <p className="text-xs text-gray-500">
                  Alimente directement le Titre VIII du Rapport Annuel 360 du Ministère
                </p>
              </div>
              <button
                onClick={() => {
                  if (onNavigateToModule) onNavigateToModule('RAPPORTS');
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-2 transition"
              >
                <span>Voir Chapitre 8 dans Rapport 360</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                <h4 className="font-bold text-gray-800 text-sm mb-3">Indicateurs Clés ESU</h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-gray-200">
                    <span className="text-gray-600">Établissements fermés :</span>
                    <strong className="text-rose-700">{statistiques.ecolesFermees}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200">
                    <span className="text-gray-600">Espaces Temporaires (ETA) :</span>
                    <strong className="text-emerald-700">{statistiques.ecolesRelocaliseesETA}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200">
                    <span className="text-gray-600">Écoles sous escorte FDS :</span>
                    <strong className="text-blue-700">{statistiques.ecolesSousEscorte}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200">
                    <span className="text-gray-600">Élèves déplacés (filles) :</span>
                    <strong className="text-gray-900">{statistiques.deplacesFilles} / {statistiques.totalDeplacesEnregistres}</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-600">Couverture cantines PAM :</span>
                    <strong className="text-amber-700">
                      {Math.round((statistiques.deplacesAvecCantine / (statistiques.totalDeplacesEnregistres || 1)) * 100)}%
                    </strong>
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                <h4 className="font-bold text-gray-800 text-sm mb-3">Recommandations Stratégiques ESU</h4>
                <ul className="text-xs text-gray-700 space-y-2 list-disc pl-4">
                  <li>Augmenter les dotations en panneaux solaires pour les serveurs Kolibri dans les ETA de Tillabéri.</li>
                  <li>Intensifier les diffusions radio de rattrapage en langues nationales (Haoussa, Zarma, Fulfulde).</li>
                  <li>Étendre le programme de bourses alimentaires pour les filles déplacées en âge de collège.</li>
                  <li>Renforcer la formation des enseignants à la pédagogie en situation de traumatisme post-crise.</li>
                </ul>
              </div>

              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                <h4 className="font-bold text-gray-800 text-sm mb-3">Partenaires Techniques et Financiers (PTF)</h4>
                <div className="space-y-2 text-xs">
                  <div className="bg-white p-2.5 rounded border border-gray-200">
                    <strong className="text-blue-700 block">UNICEF Niger</strong>
                    <span>Fourniture de 15 000 School-in-a-box et tentes ETA.</span>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-gray-200">
                    <strong className="text-amber-700 block">Programme Alimentaire Mondial (PAM)</strong>
                    <span>Cantines d'urgence pour 42 000 rations journalières.</span>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-gray-200">
                    <strong className="text-emerald-700 block">GPE & Banque Mondiale</strong>
                    <span>Financement d'urgence du Plan de Transition Éducative.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE SIGNALEMENT INCIDENT --- */}
      {showIncidentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                Signalement d'Incident Sécuritaire ESU
              </h3>
              <button
                onClick={() => setShowIncidentModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDeclarerIncident} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Région</label>
                  <select
                    value={formIncident.region}
                    onChange={e => setFormIncident({ ...formIncident, region: e.target.value })}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Niamey">Niamey</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Commune / Département</label>
                  <input
                    type="text"
                    value={formIncident.commune}
                    onChange={e => setFormIncident({ ...formIncident, commune: e.target.value })}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-rose-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Établissement / Village concerné</label>
                <input
                  type="text"
                  value={formIncident.villageEtablissement}
                  onChange={e => setFormIncident({ ...formIncident, villageEtablissement: e.target.value })}
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Type d'incident</label>
                  <select
                    value={formIncident.typeIncident}
                    onChange={e => setFormIncident({ ...formIncident, typeIncident: e.target.value as any })}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="MENACE_DIRECTE">Menace directe de groupes armés</option>
                    <option value="ATTAQUE_GROUPE_ARME">Attaque armée sur le secteur</option>
                    <option value="INONDATION_SUBMERSION">Inondation / Submersion</option>
                    <option value="INCENDIE_CRIMINEL">Incendie criminel</option>
                    <option value="OCCUPATION_SITE">Occupation du site scolaire</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Niveau de Gravité</label>
                  <select
                    value={formIncident.gravite}
                    onChange={e => setFormIncident({ ...formIncident, gravite: e.target.value as any })}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="EXTREME">Extrême (Urgence absolue)</option>
                    <option value="MAJEURE">Majeure</option>
                    <option value="MOYENNE">Moyenne</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mesures prises immédiatement</label>
                <textarea
                  rows={3}
                  value={formIncident.actionsPrises}
                  onChange={e => setFormIncident({ ...formIncident, actionsPrises: e.target.value })}
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowIncidentModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg shadow"
                >
                  Diffuser l'Alerte au Cabinet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE NOUVEAU PLAN CONTINUITÉ --- */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-amber-800 flex items-center gap-2">
                <Radio className="w-5 h-5 text-amber-600" />
                Activation d'un Plan de Continuité Pédagogique
              </h3>
              <button
                onClick={() => setShowPlanModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleActiverPlan} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">N° de l'Arrêté Officiel</label>
                  <input
                    type="text"
                    value={formPlan.arreteNumero}
                    onChange={e => setFormPlan({ ...formPlan, arreteNumero: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Région</label>
                  <select
                    value={formPlan.region}
                    onChange={e => setFormPlan({ ...formPlan, region: e.target.value })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Maradi">Maradi</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Écoles concernées</label>
                  <input
                    type="number"
                    value={formPlan.ecolesConcernees}
                    onChange={e => setFormPlan({ ...formPlan, ecolesConcernees: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Élèves couverts</label>
                  <input
                    type="number"
                    value={formPlan.elevesCouverts}
                    onChange={e => setFormPlan({ ...formPlan, elevesCouverts: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Fréquence Radio / Canaux de diffusion</label>
                <input
                  type="text"
                  value={formPlan.frequenceRadioORTN}
                  onChange={e => setFormPlan({ ...formPlan, frequenceRadioORTN: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Livrets d'auto-apprentissage</label>
                  <input
                    type="number"
                    value={formPlan.nombreLivretsDistribues}
                    onChange={e => setFormPlan({ ...formPlan, nombreLivretsDistribues: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Tablettes Kolibri Solaires</label>
                  <input
                    type="number"
                    value={formPlan.tablettesKolibriDeployees}
                    onChange={e => setFormPlan({ ...formPlan, tablettesKolibriDeployees: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg shadow"
                >
                  Activer le Plan Dégradé
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE NOUVEL ÉLÈVE DÉPLACÉ --- */}
      {showDeplaceModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-cyan-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-cyan-600" />
                Inscription d'un Élève Déplacé Interne (PDI)
              </h3>
              <button
                onClick={() => setShowDeplaceModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleInscrireDeplace} className="space-y-4 text-sm">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nom et Prénom de l'élève</label>
                  <input
                    type="text"
                    value={formDeplace.nomPrenom}
                    onChange={e => setFormDeplace({ ...formDeplace, nomPrenom: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    placeholder="Ex: Aïchatou Amadou Souley"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Sexe</label>
                  <select
                    value={formDeplace.sexe}
                    onChange={e => setFormDeplace({ ...formDeplace, sexe: e.target.value as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="F">Féminin (Fille)</option>
                    <option value="M">Masculin (Garçon)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Âge</label>
                  <input
                    type="number"
                    value={formDeplace.age}
                    onChange={e => setFormDeplace({ ...formDeplace, age: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Classe</label>
                  <input
                    type="text"
                    value={formDeplace.classe}
                    onChange={e => setFormDeplace({ ...formDeplace, classe: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    placeholder="Ex: CM1, 4ème..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Cycle</label>
                  <select
                    value={formDeplace.cycle}
                    onChange={e => setFormDeplace({ ...formDeplace, cycle: e.target.value as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="PRIMAIRE">Primaire</option>
                    <option value="COLLEGE">Collège</option>
                    <option value="LYCEE">Lycée</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">École d'Origine (Fermée)</label>
                  <input
                    type="text"
                    value={formDeplace.ecoleOrigineFermee}
                    onChange={e => setFormDeplace({ ...formDeplace, ecoleOrigineFermee: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">École ou Site ETA d'Accueil</label>
                  <input
                    type="text"
                    value={formDeplace.ecoleAccueilActuelle}
                    onChange={e => setFormDeplace({ ...formDeplace, ecoleAccueilActuelle: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nom du Parent / Tuteur</label>
                  <input
                    type="text"
                    value={formDeplace.nomTuteurRefugie}
                    onChange={e => setFormDeplace({ ...formDeplace, nomTuteurRefugie: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Téléphone de Contact</label>
                  <input
                    type="text"
                    value={formDeplace.contactUrgence}
                    onChange={e => setFormDeplace({ ...formDeplace, contactUrgence: e.target.value })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg border space-y-2">
                <div className="text-xs font-bold text-gray-700">Prestations d'Urgence Immédiates :</div>
                <div className="flex gap-4 text-xs">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formDeplace.kitScolaireUNICEF}
                      onChange={e => setFormDeplace({ ...formDeplace, kitScolaireUNICEF: e.target.checked })}
                      className="rounded text-cyan-600"
                    />
                    <span>Dotation Kit UNICEF « School-in-a-box »</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formDeplace.cantineUrgencePAM}
                      onChange={e => setFormDeplace({ ...formDeplace, cantineUrgencePAM: e.target.checked })}
                      className="rounded text-amber-600"
                    />
                    <span>Inscription Cantine d'Urgence PAM</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowDeplaceModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg shadow"
                >
                  Enregistrer & Générer Matricule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE MODIFICATION STATUT ÉTABLISSEMENT --- */}
      {selectedEtabPourStatut && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-gray-900">
                Mise à jour statut : {selectedEtabPourStatut.nomEtablissement}
              </h3>
              <button
                onClick={() => setSelectedEtabPourStatut(null)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nouveau Statut</label>
                <select
                  value={formChangementStatut.nouveauStatut}
                  onChange={e => setFormChangementStatut({ ...formChangementStatut, nouveauStatut: e.target.value as any })}
                  className="w-full border rounded-lg p-2"
                >
                  <option value="FERME_INSECURITE">Fermé pour insécurité</option>
                  <option value="RELOCALISE_ETA">Relocalisé en Espace Temporaire (ETA)</option>
                  <option value="OUVERT_SOUS_ESCORT">Ouvert sous escorte / surveillance FDS</option>
                  <option value="OUVERT_NORMAL">Ouvert normal (Situation rétablie)</option>
                </select>
              </div>

              {formChangementStatut.nouveauStatut === 'RELOCALISE_ETA' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Site de relocalisation</label>
                  <input
                    type="text"
                    value={formChangementStatut.siteRelocalisation}
                    onChange={e => setFormChangementStatut({ ...formChangementStatut, siteRelocalisation: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    placeholder="Ex: Site ETA Filingué Nord"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Observation / Motif officiel</label>
                <textarea
                  rows={3}
                  value={formChangementStatut.observation}
                  onChange={e => setFormChangementStatut({ ...formChangementStatut, observation: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  placeholder="Justification de la décision..."
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setSelectedEtabPourStatut(null)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleModifierStatutEtablissement}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg shadow"
                >
                  Certifier la Modification (WORM)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
