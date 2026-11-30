/**
 * SIGEA-MEN Niger V5.0 - Module Gestion des Urgences Humanitaires
 * - Suivi en temps réel des établissements en zone de conflit ou sinistrés
 * - Fiche de saisie État des Infrastructures Sinistrées
 * - Fiche de saisie Statut des Enseignants Déplacés
 * - Fiche de saisie Besoins en Kits d'Urgence
 * - Interface de Référencement Interministériel Élèves Vulnérables -> Action Sociale & Santé
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Radio,
  RefreshCw,
  Building2,
  Users,
  Package,
  HeartHandshake,
  FileDown,
  FileSpreadsheet,
  Search,
  CheckCircle2,
  Plus,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  HAZARDS_ESU_NIGER,
  HumanitarianSchoolStatusRecord,
  StatutOperationnelHumanitaire,
  InfrastructureDamageSheetRecord,
  DisplacedTeacherRecord,
  StatutEnseignantDeplace,
  EmergencyKitNeedRecord,
  StatutLivraisonKit,
  TypeAleaNiger
} from '../../../data/nigerTerritorialCrisisReferralData';
import { EsuReferralStorageService } from '../../../services/esuReferralStorageService';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { TableDataExportService } from '../../../services/tableExportService';
import { SpeechDictationButton } from '../../common/SpeechDictationButton';
import { FicheTransfertSocialSante } from '../interministeriel/FicheTransfertSocialSante';

interface ModuleUrgencesHumanitairesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

type HumTab = 'TEMPS_REEL' | 'INFRA' | 'ENSEIGNANTS' | 'KITS' | 'TRANSFERT_SS';

const REGIONS_NIGER = ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'] as const;

const STATUT_ECOLE_LABELS: Record<StatutOperationnelHumanitaire, string> = {
  EN_CONFLIT_ACTIF: 'Zone Conflit Actif',
  SINISTRE_CATASTROPHE: 'Sinistré / Catastrophe',
  FERME_SECURITE: 'Fermé (Sécurité)',
  RELOCALISE_ETA: 'Relocalisé (Centre ETA)',
  OUVERT_DOUBLE_FLUX: 'Ouvert Double Flux',
  REOUVERT_SOUS_ESCORTE: 'Réouvert sous Escorte'
};

const STATUT_ENS_LABELS: Record<StatutEnseignantDeplace, string> = {
  REDEPLOYE_ECOLE_HOTE: 'Redéployé École Hôte',
  AFFECTE_CENTRE_ETAPE: 'Affecté Centre ETAPE',
  EN_ATTENTE_REDEPLOIEMENT: 'En Attente Redéploiement',
  INJOIGNABLE_ZONE_CRISE: 'Injoignable / Zone Crise',
  EN_SOIN_SOUTIEN_PSY: 'En Soin / Soutien Psy'
};

const STATUT_KIT_LABELS: Record<StatutLivraisonKit, string> = {
  DEMANDE: 'Demandé (Terrain)',
  VALIDE_DREN: 'Validé DREN',
  EN_ACHEMINEMENT: 'En Acheminement',
  LIVRE_CONFORME: 'Livré & Réceptionné'
};

export const ModuleUrgencesHumanitaires: React.FC<ModuleUrgencesHumanitairesProps> = ({
  currentUser,
  activeSubModule
}) => {
  const [activeTab, setActiveTab] = useState<HumTab>('TEMPS_REEL');
  const [schools, setSchools] = useState<HumanitarianSchoolStatusRecord[]>(() =>
    EsuReferralStorageService.getHumanitarianSchools()
  );
  const [infraSheets, setInfraSheets] = useState<InfrastructureDamageSheetRecord[]>(() =>
    EsuReferralStorageService.getInfraDamageSheets()
  );
  const [teachers, setTeachers] = useState<DisplacedTeacherRecord[]>(() =>
    EsuReferralStorageService.getDisplacedTeachers()
  );
  const [kits, setKits] = useState<EmergencyKitNeedRecord[]>(() =>
    EsuReferralStorageService.getEmergencyKitNeeds()
  );

  // Suivi temps réel
  const [autoSync, setAutoSync] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() => new Date().toTimeString().slice(0, 8));
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [criseTypeFilter, setCriseTypeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddSchoolForm, setShowAddSchoolForm] = useState(false);

  // Pré-remplissage contextuel vers fiches ou transfert social/santé
  const [contextSchool, setContextSchool] = useState<{
    nom: string;
    region: string;
    commune: string;
  }>({ nom: '', region: 'Tillabéri', commune: '' });

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  // Sync subMenu -> activeTab
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'hum_temps_reel') setActiveTab('TEMPS_REEL');
    else if (activeSubModule === 'hum_infra') setActiveTab('INFRA');
    else if (activeSubModule === 'hum_enseignants') setActiveTab('ENSEIGNANTS');
    else if (activeSubModule === 'hum_kits') setActiveTab('KITS');
    else if (activeSubModule === 'hum_transfert') setActiveTab('TRANSFERT_SS');
  }, [activeSubModule]);

  // Ecoute globale des changements localStorage
  const reloadAll = () => {
    setSchools(EsuReferralStorageService.getHumanitarianSchools());
    setInfraSheets(EsuReferralStorageService.getInfraDamageSheets());
    setTeachers(EsuReferralStorageService.getDisplacedTeachers());
    setKits(EsuReferralStorageService.getEmergencyKitNeeds());
    setLastSyncTime(new Date().toTimeString().slice(0, 8));
  };

  useEffect(() => {
    window.addEventListener('sigea:esu_data_updated', reloadAll);
    return () => window.removeEventListener('sigea:esu_data_updated', reloadAll);
  }, []);

  // Rafraichissement périodique si suivi temps réel activé
  useEffect(() => {
    if (!autoSync) return;
    const timer = setInterval(() => {
      setSchools(EsuReferralStorageService.getHumanitarianSchools());
      setLastSyncTime(new Date().toTimeString().slice(0, 8));
    }, 15000);
    return () => clearInterval(timer);
  }, [autoSync]);

  // ---- ÉTAT FORMULAIRE NOUVELLE ÉCOLE SINISTRÉE ----
  const [newSchool, setNewSchool] = useState({
    codeEtablissement: '',
    nomEtablissement: '',
    region: 'Tillabéri' as HumanitarianSchoolStatusRecord['region'],
    departement: '',
    commune: '',
    localite: '',
    typeCrise: 'CONFLIT_INSECURITE' as HumanitarianSchoolStatusRecord['typeCrise'],
    aleaActif: 'CONFLIT_ARME' as TypeAleaNiger,
    statutOperationnel: 'EN_CONFLIT_ACTIF' as StatutOperationnelHumanitaire,
    niveauSecurite: 'ROUGE_CRITIQUE' as HumanitarianSchoolStatusRecord['niveauSecurite'],
    elevesInscrits: 280,
    elevesPdiAccueillis: 45,
    elevesEnRupture: 60,
    enseignantsRequis: 7,
    enseignantsPresents: 4,
    sallesUtilisables: 4,
    sallesSinistrees: 3,
    besoinKitsPrioritaire: 'CRITIQUE' as HumanitarianSchoolStatusRecord['besoinKitsPrioritaire'],
    sourceRemontee: 'Application Terrain Directeur / ICEP',
    pointFocalDirecteur: '',
    telephoneFocal: ''
  });

  // ---- ÉTAT FICHE INFRASTRUCTURES SINISTRÉES ----
  const [infraForm, setInfraForm] = useState({
    dateConstat: new Date().toISOString().split('T')[0],
    region: 'Tillabéri',
    commune: 'Torodi',
    nomEtablissement: 'Groupe Scolaire Makalondi 1',
    causeSinistre: 'TERRORISME_MENACE' as TypeAleaNiger,
    sallesDurDetruites: 0,
    sallesDurEndommagees: 2,
    paillotesBruleesOuDetruites: 3,
    toituresArrachees: 1,
    latrinesHorsService: 2,
    pointEauEndommage: false,
    clotureEndommagee: true,
    tentesEtaNecessaires: 3,
    inspectionGenieDiesRequise: true,
    degatsMobilierManuels: '',
    coutEstimeFcfa: 12000000,
    redacteurNom: `${currentUser.prenom} ${currentUser.nom}`,
    observationsTerrain: ''
  });

  // ---- ÉTAT FICHE ENSEIGNANTS DÉPLACÉS ----
  const [teacherForm, setTeacherForm] = useState({
    matricule: '',
    nomComplet: '',
    sexe: 'M' as 'F' | 'M',
    corpsGrade: 'Instituteur Adjoint (Contractuel État)',
    regionOrigine: 'Tillabéri',
    ecoleOrigineFermee: '',
    communeOrigine: '',
    localiteAccueil: '',
    etablissementRedepoiement: '',
    statut: 'EN_ATTENTE_REDEPLOIEMENT' as StatutEnseignantDeplace,
    continuiteSalaire: 'ASSUREE' as DisplacedTeacherRecord['continuiteSalaire'],
    besoinSoutienPsy: false,
    besoinLogementUrgence: true,
    dateDeplacement: new Date().toISOString().split('T')[0],
    telephone: '',
    observations: ''
  });

  // ---- ÉTAT FICHE BESOINS EN KITS D'URGENCE ----
  const [kitForm, setKitForm] = useState({
    dateDemande: new Date().toISOString().split('T')[0],
    region: 'Tillabéri',
    commune: 'Torodi',
    siteOuEtablissement: 'Groupe Scolaire Makalondi 1',
    priorite: 'IMMEDIATE_48H' as EmergencyKitNeedRecord['priorite'],
    kitsElevesQte: 180,
    kitsEnseignantsQte: 8,
    tentesEta72m2Qte: 2,
    mallesRecreativesQte: 2,
    kitsDigniteWashFillesQte: 60,
    kitsRadioSolaireKolibriQte: 10,
    partenaireLogistique: 'DREN / UNICEF / Protection Civile',
    demandeurNom: `${currentUser.prenom} ${currentUser.nom}`,
    justificationBesoins: ''
  });

  const filteredSchools = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return schools.filter(s => {
      if (regionFilter !== 'ALL' && s.region !== regionFilter) return false;
      if (criseTypeFilter !== 'ALL' && s.typeCrise !== criseTypeFilter) return false;
      if (!q) return true;
      return (
        s.nomEtablissement.toLowerCase().includes(q) ||
        s.commune.toLowerCase().includes(q) ||
        s.localite.toLowerCase().includes(q) ||
        s.codeEtablissement.toLowerCase().includes(q)
      );
    });
  }, [schools, regionFilter, criseTypeFilter, searchQuery]);

  const kpis = useMemo(() => {
    const ecolesSuivies = schools.length;
    const ecolesCritiques = schools.filter(
      s => s.statutOperationnel === 'EN_CONFLIT_ACTIF' || s.statutOperationnel === 'FERME_SECURITE' || s.statutOperationnel === 'SINISTRE_CATASTROPHE'
    ).length;
    const elevesEnRupture = schools.reduce((acc, s) => acc + s.elevesEnRupture, 0);
    const elevesPdi = schools.reduce((acc, s) => acc + s.elevesPdiAccueillis, 0);
    const sallesSinistrees = infraSheets.reduce(
      (acc, i) => acc + i.sallesDurDetruites + i.sallesDurEndommagees + i.paillotesBruleesOuDetruites,
      0
    );
    const ensEnAttente = teachers.filter(t => t.statut === 'EN_ATTENTE_REDEPLOIEMENT' || t.statut === 'INJOIGNABLE_ZONE_CRISE').length;
    const kitsElevesTotal = kits.reduce((acc, k) => acc + k.kitsElevesQte, 0);
    return {
      ecolesSuivies,
      ecolesCritiques,
      elevesEnRupture,
      elevesPdi,
      sallesSinistrees,
      ensTotal: teachers.length,
      ensEnAttente,
      kitsElevesTotal
    };
  }, [schools, infraSheets, teachers, kits]);

  const handleOpenContextualSheet = (
    tab: HumTab,
    school: HumanitarianSchoolStatusRecord
  ) => {
    setContextSchool({
      nom: school.nomEtablissement,
      region: school.region,
      commune: school.commune
    });
    if (tab === 'INFRA') {
      setInfraForm(prev => ({
        ...prev,
        region: school.region,
        commune: school.commune,
        nomEtablissement: school.nomEtablissement,
        causeSinistre: school.aleaActif
      }));
    } else if (tab === 'KITS') {
      setKitForm(prev => ({
        ...prev,
        region: school.region,
        commune: school.commune,
        siteOuEtablissement: school.nomEtablissement
      }));
    }
    setActiveTab(tab);
  };

  const handleExportPdf = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'Situation Temps Réel des Urgences Humanitaires Scolaires (MEN Niger)',
      subtitle: 'Suivi des établissements en zone de conflit/sinistrés, dégâts infrastructures, enseignants déplacés & kits',
      category: 'Cellule Urgences Humanitaires ESU',
      referenceCode: 'MEN-HUM-2026',
      legalBase: 'Plan National de Contingence ESU & Déclaration Écoles Sûres',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      columns: [
        { header: 'Code & Établissement', key: 'etablissement', width: 55 },
        { header: 'DREN / Commune', key: 'territoire', width: 38 },
        { header: 'Crise & Statut Temps Réel', key: 'statut', width: 42 },
        { header: 'Élèves (PDI / Rupture)', key: 'eleves', width: 32 },
        { header: 'Profs & Salles Sin.', key: 'ressources', width: 28 }
      ],
      data: filteredSchools.map(s => ({
        etablissement: `${s.codeEtablissement} · ${s.nomEtablissement}`,
        territoire: `${s.region} / ${s.commune}`,
        statut: `${STATUT_ECOLE_LABELS[s.statutOperationnel]} (${s.aleaActif})`,
        eleves: `${s.elevesInscrits} tot. · ${s.elevesPdiAccueillis} PDI · ${s.elevesEnRupture} rupt.`,
        ressources: `${s.enseignantsPresents}/${s.enseignantsRequis} profs · ${s.sallesSinistrees} salles sin.`
      })),
      metrics: [
        { label: 'Écoles Suivies', value: kpis.ecolesSuivies },
        { label: 'Fermées / Sinistrées', value: kpis.ecolesCritiques },
        { label: 'Profs Déplacés', value: kpis.ensTotal },
        { label: 'Kits Élèves Demandés', value: kpis.kitsElevesTotal }
      ],
      filename: `SIGEA_Urgences_Humanitaires_${new Date().toISOString().split('T')[0]}`,
      themeColor: 'OCRE'
    });
  };

  const handleExportExcel = () => {
    TableDataExportService.exportToExcel({
      filename: `SIGEA_Urgences_Humanitaires_${new Date().toISOString().split('T')[0]}`,
      title: 'Registre Temps Réel Écoles en Zone de Conflit ou Sinistrées',
      sheetName: 'Urgences_Humanitaires',
      data: filteredSchools.map(s => ({
        Code: s.codeEtablissement,
        Etablissement: s.nomEtablissement,
        Region: s.region,
        Commune: s.commune,
        Type_Crise: s.typeCrise,
        Alea: s.aleaActif,
        Statut_Temps_Reel: STATUT_ECOLE_LABELS[s.statutOperationnel],
        Securite: s.niveauSecurite,
        Eleves_Inscrits: s.elevesInscrits,
        Eleves_PDI: s.elevesPdiAccueillis,
        Eleves_Rupture: s.elevesEnRupture,
        Enseignants_Presents: s.enseignantsPresents,
        Enseignants_Requis: s.enseignantsRequis,
        Salles_Sinistrees: s.sallesSinistrees,
        Dernier_Signalement: s.dernierSignalement
      }))
    });
  };

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-700 text-white shadow-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* EN-TÊTE TEMPS RÉEL */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
              <span className="inline-flex items-center gap-1.5">
                <Radio className={`w-3.5 h-3.5 ${autoSync ? 'animate-pulse text-rose-600' : ''}`} />
                CENTRE HUMANITAIRE ESU
              </span>
              <span>·</span>
              <span>CONFLITS, CATASTROPHES, ENSEIGNANTS DÉPLACÉS &amp; RÉFÉRENCEMENT SOCIAL/SANTÉ</span>
              <span>·</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">
                Dernière sync : {lastSyncTime}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <ShieldAlert className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
              Gestion des Urgences Humanitaires Scolaires
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Supervision en temps réel des établissements en zone de conflit ou sinistrés, saisie structurée de l'état des infrastructures, suivi des enseignants déplacés, dotations en kits d'urgence et transfert officiel des élèves vulnérables vers l'Action Sociale et la Santé Publique.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoSync(v => !v)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                autoSync
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${autoSync ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
              {autoSync ? 'Temps Réel Actif' : 'Temps Réel Pausé'}
            </button>
            <button
              type="button"
              onClick={() => {
                reloadAll();
                notify('Flux établissements temps réel actualisé.');
              }}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 text-xs font-bold cursor-pointer"
            >
              Actualiser
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Excel
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              PDF Situation
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Écoles Zones Conflit / Sinistrées</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {kpis.ecolesSuivies}
            </div>
            <div className="text-[11px] text-rose-700 dark:text-rose-400 font-semibold">
              {kpis.ecolesCritiques} en alerte critique / fermées
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Élèves PDI &amp; En Rupture</div>
            <div className="text-xl font-black font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-0.5">
              {kpis.elevesPdi.toLocaleString('fr-FR')}
            </div>
            <div className="text-[11px] text-rose-700 dark:text-rose-400 font-semibold">
              {kpis.elevesEnRupture} en rupture de scolarité
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Infrastructures &amp; Enseignants</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {kpis.sallesSinistrees} salles · {kpis.ensTotal} profs
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold">
              {kpis.ensEnAttente} enseignant(s) à redéployer
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Besoins Kits d'Urgence</div>
            <div className="text-xl font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
              {kpis.kitsElevesTotal.toLocaleString('fr-FR')} kits
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">
              {kits.length} demandes en chaîne logistique
            </div>
          </div>
        </div>
      </div>

      {/* ONGLETS DE NAVIGATION INTERNES */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 gap-y-1 ">
        {[
          { id: 'TEMPS_REEL', label: `1. Suivi Temps Réel Écoles (${schools.length})`, icon: <Radio className="w-4 h-4" /> },
          { id: 'INFRA', label: `2. Fiche État Infrastructures (${infraSheets.length})`, icon: <Building2 className="w-4 h-4" /> },
          { id: 'ENSEIGNANTS', label: `3. Fiche Enseignants Déplacés (${teachers.length})`, icon: <Users className="w-4 h-4" /> },
          { id: 'KITS', label: `4. Fiche Besoins Kits d'Urgence (${kits.length})`, icon: <Package className="w-4 h-4" /> },
          { id: 'TRANSFERT_SS', label: '5. Référencement Action Sociale & Santé', icon: <HeartHandshake className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as HumTab)}
            className={`px-3.5 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-rose-600 text-rose-800 dark:text-rose-300 bg-rose-50/70 dark:bg-rose-950/40'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1 : SUIVI EN TEMPS RÉEL DES ÉTABLISSEMENTS CONFLIT / SINISTRÉS   */}
      {/* ===================================================================== */}
      {activeTab === 'TEMPS_REEL' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Rechercher école, code, commune ou village..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <SpeechDictationButton size="sm" iconOnly onTranscript={t => setSearchQuery(t)} />

              <select
                value={regionFilter}
                onChange={e => setRegionFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="ALL">Toutes les 8 Régions</option>
                {REGIONS_NIGER.map(r => (
                  <option key={r} value={r}>DREN {r}</option>
                ))}
              </select>

              <select
                value={criseTypeFilter}
                onChange={e => setCriseTypeFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="ALL">Tous Types de Crise</option>
                <option value="CONFLIT_INSECURITE">Zone Conflit / Insécurité</option>
                <option value="CATASTROPHE_NATURELLE">Sinistre / Catastrophe Naturelle</option>
                <option value="MIXTE_CONFLIT_SINISTRE">Mixte Conflit + Sinistre</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAddSchoolForm(v => !v)}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              {showAddSchoolForm ? 'Fermer Formulaire' : 'Enrôler École Sinistrée / Conflit'}
            </button>
          </div>

          {showAddSchoolForm && (
            <form
              onSubmit={e => {
                e.preventDefault();
                if (!newSchool.nomEtablissement || !newSchool.commune) return;
                EsuReferralStorageService.addHumanitarianSchool(
                  {
                    ...newSchool,
                    codeEtablissement:
                      newSchool.codeEtablissement.trim() ||
                      `${newSchool.region.slice(0, 3).toUpperCase()}-ESU-${Math.floor(100 + Math.random() * 899)}`
                  },
                  currentUser
                );
                reloadAll();
                setShowAddSchoolForm(false);
                notify(`Établissement ${newSchool.nomEtablissement} ajouté au monitoring temps réel.`);
              }}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-600 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Établissement *</label>
                <input
                  type="text"
                  required
                  value={newSchool.nomEtablissement}
                  onChange={e => setNewSchool(p => ({ ...p, nomEtablissement: e.target.value }))}
                  placeholder="Ex: EP Fombita (Tillabéri)"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Région DREN *</label>
                <select
                  value={newSchool.region}
                  onChange={e => setNewSchool(p => ({ ...p, region: e.target.value as any }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  {REGIONS_NIGER.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Commune / Localité *</label>
                <input
                  type="text"
                  required
                  value={newSchool.commune}
                  onChange={e => setNewSchool(p => ({ ...p, commune: e.target.value, localite: e.target.value }))}
                  placeholder="Ex: Gothèye"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Aléa / Crise Active</label>
                <select
                  value={newSchool.aleaActif}
                  onChange={e => setNewSchool(p => ({ ...p, aleaActif: e.target.value as TypeAleaNiger }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  {HAZARDS_ESU_NIGER.map(h => (
                    <option key={h.code} value={h.code}>{h.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Directeur / Point Focal</label>
                <input
                  type="text"
                  value={newSchool.pointFocalDirecteur}
                  onChange={e => setNewSchool(p => ({ ...p, pointFocalDirecteur: e.target.value }))}
                  placeholder="Nom et téléphone"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Élèves en rupture</label>
                <input
                  type="number"
                  min={0}
                  value={newSchool.elevesEnRupture}
                  onChange={e => setNewSchool(p => ({ ...p, elevesEnRupture: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Salles sinistrées</label>
                <input
                  type="number"
                  min={0}
                  value={newSchool.sallesSinistrees}
                  onChange={e => setNewSchool(p => ({ ...p, sallesSinistrees: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                >
                  Enregistrer &amp; Surveiller
                </button>
              </div>
            </form>
          )}

          {/* TABLEAU TEMPS RÉEL DES ÉCOLES */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] font-black uppercase text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-3">Établissement &amp; Territoire</th>
                    <th className="py-3 px-3">Aléa &amp; Dernier Signalement</th>
                    <th className="py-3 px-3">Statut Opérationnel Temps Réel</th>
                    <th className="py-3 px-3">Effectifs / PDI / Rupture</th>
                    <th className="py-3 px-3">Profs &amp; Salles</th>
                    <th className="py-3 px-3 text-right">Fiches &amp; Référencement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredSchools.map(s => {
                    const aleaLabel = HAZARDS_ESU_NIGER.find(h => h.code === s.aleaActif)?.label || s.aleaActif;
                    return (
                      <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3 px-3">
                          <div className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                            {s.codeEtablissement} · {s.region} · {s.commune}
                          </div>
                          <div className="font-black text-slate-900 dark:text-white mt-0.5">{s.nomEtablissement}</div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400">
                            Focal : {s.pointFocalDirecteur} ({s.telephoneFocal})
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className={`font-bold ${
                            s.niveauSecurite === 'ROUGE_CRITIQUE'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}>
                            {aleaLabel}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                            {s.dernierSignalement}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">{s.sourceRemontee}</div>
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={s.statutOperationnel}
                            onChange={e => {
                              const next = EsuReferralStorageService.updateHumanitarianSchoolStatus(
                                s.id,
                                e.target.value as StatutOperationnelHumanitaire,
                                currentUser
                              );
                              setSchools(next);
                              notify(`Statut temps réel actualisé pour ${s.nomEtablissement}`);
                            }}
                            className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          >
                            {Object.entries(STATUT_ECOLE_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>{v}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums">
                          <div className="font-bold text-slate-900 dark:text-white">{s.elevesInscrits} inscrits</div>
                          <div className="text-[11px] text-amber-700 dark:text-amber-400">{s.elevesPdiAccueillis} PDI accueillis</div>
                          {s.elevesEnRupture > 0 && (
                            <div className="text-[11px] font-bold text-rose-700 dark:text-rose-400">
                              {s.elevesEnRupture} en rupture
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums">
                          <div className="text-slate-800 dark:text-slate-200">
                            Profs : {s.enseignantsPresents}/{s.enseignantsRequis}
                          </div>
                          <div className="text-[11px] text-rose-700 dark:text-rose-400 font-bold">
                            {s.sallesSinistrees} salles sinistrées
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenContextualSheet('INFRA', s)}
                              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[10px] font-bold cursor-pointer hover:border-amber-500"
                            >
                              + Fiche Infra
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenContextualSheet('KITS', s)}
                              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[10px] font-bold cursor-pointer hover:border-emerald-500"
                            >
                              + Kits
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenContextualSheet('TRANSFERT_SS', s)}
                              className="px-2 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              Référer Élève
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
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

      {/* ===================================================================== */}
      {/* TAB 2 : FICHE DE SAISIE ÉTAT DES INFRASTRUCTURES SINISTRÉES           */}
      {/* ===================================================================== */}
      {activeTab === 'INFRA' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <form
            onSubmit={e => {
              e.preventDefault();
              const created = EsuReferralStorageService.addInfraDamageSheet(infraForm, currentUser);
              reloadAll();
              notify(`Fiche infrastructure ${created.numeroFiche} enregistrée & horodatée.`);
            }}
            className="xl:col-span-6 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4"
          >
            <div>
              <div className="text-[11px] font-mono font-bold text-rose-700 dark:text-rose-400">
                FICHE D'ÉVALUATION INFRASTRUCTURES SINISTRÉES · F-HUM-INF
              </div>
              <h2 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                Constat Détaillé des Dégâts Bâti Scolaire, WASH &amp; Abris ETA
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Région DREN *</label>
                <select
                  value={infraForm.region}
                  onChange={e => setInfraForm(p => ({ ...p, region: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {REGIONS_NIGER.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Commune *</label>
                <input
                  type="text"
                  required
                  value={infraForm.commune}
                  onChange={e => setInfraForm(p => ({ ...p, commune: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Date Constat</label>
                <input
                  type="date"
                  value={infraForm.dateConstat}
                  onChange={e => setInfraForm(p => ({ ...p, dateConstat: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Établissement Sinistré *</label>
                <input
                  type="text"
                  required
                  value={infraForm.nomEtablissement}
                  onChange={e => setInfraForm(p => ({ ...p, nomEtablissement: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Cause du Sinistre</label>
                <select
                  value={infraForm.causeSinistre}
                  onChange={e => setInfraForm(p => ({ ...p, causeSinistre: e.target.value as TypeAleaNiger }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {HAZARDS_ESU_NIGER.map(h => (
                    <option key={h.code} value={h.code}>{h.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Salles dur détruites</label>
                <input
                  type="number"
                  min={0}
                  value={infraForm.sallesDurDetruites}
                  onChange={e => setInfraForm(p => ({ ...p, sallesDurDetruites: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Salles dur fissurées</label>
                <input
                  type="number"
                  min={0}
                  value={infraForm.sallesDurEndommagees}
                  onChange={e => setInfraForm(p => ({ ...p, sallesDurEndommagees: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Paillotes brûlées/détr.</label>
                <input
                  type="number"
                  min={0}
                  value={infraForm.paillotesBruleesOuDetruites}
                  onChange={e => setInfraForm(p => ({ ...p, paillotesBruleesOuDetruites: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Toitures arrachées</label>
                <input
                  type="number"
                  min={0}
                  value={infraForm.toituresArrachees}
                  onChange={e => setInfraForm(p => ({ ...p, toituresArrachees: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Latrines hors service</label>
                <input
                  type="number"
                  min={0}
                  value={infraForm.latrinesHorsService}
                  onChange={e => setInfraForm(p => ({ ...p, latrinesHorsService: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Tentes ETA nécessaires</label>
                <input
                  type="number"
                  min={0}
                  value={infraForm.tentesEtaNecessaires}
                  onChange={e => setInfraForm(p => ({ ...p, tentesEtaNecessaires: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={infraForm.pointEauEndommage}
                  onChange={e => setInfraForm(p => ({ ...p, pointEauEndommage: e.target.checked }))}
                />
                <span>Point d'eau / forage endommagé</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={infraForm.clotureEndommagee}
                  onChange={e => setInfraForm(p => ({ ...p, clotureEndommagee: e.target.checked }))}
                />
                <span>Clôture de sécurité endommagée</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={infraForm.inspectionGenieDiesRequise}
                  onChange={e => setInfraForm(p => ({ ...p, inspectionGenieDiesRequise: e.target.checked }))}
                />
                <span>Expertise Génie Scolaire DIES urgente</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Dégâts mobilier &amp; manuels</label>
                <input
                  type="text"
                  value={infraForm.degatsMobilierManuels}
                  onChange={e => setInfraForm(p => ({ ...p, degatsMobilierManuels: e.target.value }))}
                  placeholder="Ex: 40 tables-bancs, 200 manuels..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Coût réhabilitation estimé (FCFA)</label>
                <input
                  type="number"
                  min={0}
                  step={500000}
                  value={infraForm.coutEstimeFcfa}
                  onChange={e => setInfraForm(p => ({ ...p, coutEstimeFcfa: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Observations de terrain</label>
                <SpeechDictationButton
                  size="xs"
                  iconOnly
                  onTranscript={t => setInfraForm(p => ({ ...p, observationsTerrain: p.observationsTerrain ? `${p.observationsTerrain} ${t}` : t }))}
                />
              </div>
              <textarea
                rows={2}
                value={infraForm.observationsTerrain}
                onChange={e => setInfraForm(p => ({ ...p, observationsTerrain: e.target.value }))}
                placeholder="Préciser l'état des fondations, site de repli identifié, urgence..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black cursor-pointer"
            >
              Enregistrer Fiche État Infrastructures Sinistrées
            </button>
          </form>

          {/* HISTORIQUE FICHES INFRASTRUCTURES */}
          <div className="xl:col-span-6 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              Fiches Infrastructures Sinistrées Saisies ({infraSheets.length})
            </h3>
            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {infraSheets.map(inf => (
                <div key={inf.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono font-bold text-rose-700 dark:text-rose-400">
                        {inf.numeroFiche} · {inf.dateConstat} · {inf.region} / {inf.commune}
                      </div>
                      <div className="text-xs font-black text-slate-900 dark:text-white mt-0.5">
                        {inf.nomEtablissement}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        MinisterialPdfExportService.exportTableToPdf({
                          title: `Fiche État Infrastructures Sinistrées · ${inf.numeroFiche}`,
                          subtitle: `${inf.nomEtablissement} (${inf.region} / ${inf.commune})`,
                          category: 'Urgences Humanitaires — Évaluation Bâti Scolaire',
                          referenceCode: inf.numeroFiche,
                          legalBase: 'Plan National de Contingence ESU & DIES',
                          authorName: inf.redacteurNom,
                          authorRole: currentUser.roleLibelle,
                          columns: [
                            { header: 'Indicateur Dégât', key: 'k', width: 65 },
                            { header: 'Constat Terrain', key: 'v', width: 110 }
                          ],
                          data: [
                            { k: 'Cause Sinistre', v: inf.causeSinistre },
                            { k: 'Salles en dur (Détruites / Fissurées)', v: `${inf.sallesDurDetruites} détruites / ${inf.sallesDurEndommagees} endommagées` },
                            { k: 'Paillotes détruites & Toitures', v: `${inf.paillotesBruleesOuDetruites} paillotes / ${inf.toituresArrachees} toitures` },
                            { k: 'WASH (Latrines / Eau)', v: `${inf.latrinesHorsService} latrines HS · Point d'eau ${inf.pointEauEndommage ? 'endommagé' : 'intact'}` },
                            { k: 'Tentes ETA Requises', v: `${inf.tentesEtaNecessaires} tentes 72m²` },
                            { k: 'Dégâts Mobilier & Manuels', v: inf.degatsMobilierManuels },
                            { k: 'Estimation Réhabilitation', v: `${inf.coutEstimeFcfa.toLocaleString('fr-FR')} FCFA` },
                            { k: 'Observations', v: inf.observationsTerrain }
                          ],
                          filename: inf.numeroFiche,
                          themeColor: 'OCRE'
                        })
                      }
                      className="px-2 py-1 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[10px] font-bold cursor-pointer"
                    >
                      PDF
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    <div>Dur : {inf.sallesDurDetruites} détr. / {inf.sallesDurEndommagees} end.</div>
                    <div>Paillotes : {inf.paillotesBruleesOuDetruites}</div>
                    <div>Tentes ETA : {inf.tentesEtaNecessaires}</div>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="font-bold">Estimation : {inf.coutEstimeFcfa.toLocaleString('fr-FR')} FCFA</span> · {inf.observationsTerrain}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3 : FICHE DE SAISIE STATUT DES ENSEIGNANTS DÉPLACÉS               */}
      {/* ===================================================================== */}
      {activeTab === 'ENSEIGNANTS' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <form
            onSubmit={e => {
              e.preventDefault();
              if (!teacherForm.nomComplet || !teacherForm.ecoleOrigineFermee) return;
              const created = EsuReferralStorageService.addDisplacedTeacher(
                {
                  ...teacherForm,
                  matricule: teacherForm.matricule.trim() || `MEN-${Math.floor(100000 + Math.random() * 899999)}-N`
                },
                currentUser
              );
              reloadAll();
              notify(`Enseignant déplacé ${created.nomComplet} enregistré (${created.matricule}).`);
            }}
            className="xl:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3.5"
          >
            <div>
              <div className="text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400">
                FICHE STATUT ENSEIGNANT DÉPLACÉ · F-HUM-ENS
              </div>
              <h2 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                Déclaration &amp; Redéploiement d'un Enseignant en Zone de Crise
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Nom Complet *</label>
                <input
                  type="text"
                  required
                  value={teacherForm.nomComplet}
                  onChange={e => setTeacherForm(p => ({ ...p, nomComplet: e.target.value }))}
                  placeholder="Ex: Moussa Adamou"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Matricule MEN</label>
                <input
                  type="text"
                  value={teacherForm.matricule}
                  onChange={e => setTeacherForm(p => ({ ...p, matricule: e.target.value }))}
                  placeholder="MEN-125400-B"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Corps / Grade</label>
                <input
                  type="text"
                  value={teacherForm.corpsGrade}
                  onChange={e => setTeacherForm(p => ({ ...p, corpsGrade: e.target.value }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Région d'Origine</label>
                <select
                  value={teacherForm.regionOrigine}
                  onChange={e => setTeacherForm(p => ({ ...p, regionOrigine: e.target.value }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {REGIONS_NIGER.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">École d'Origine Fermée *</label>
                <input
                  type="text"
                  required
                  value={teacherForm.ecoleOrigineFermee}
                  onChange={e => setTeacherForm(p => ({ ...p, ecoleOrigineFermee: e.target.value }))}
                  placeholder="Ex: EP Alambéré"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Commune Origine</label>
                <input
                  type="text"
                  value={teacherForm.communeOrigine}
                  onChange={e => setTeacherForm(p => ({ ...p, communeOrigine: e.target.value }))}
                  placeholder="Ex: Torodi"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Site / Localité d'Accueil</label>
                <input
                  type="text"
                  value={teacherForm.localiteAccueil}
                  onChange={e => setTeacherForm(p => ({ ...p, localiteAccueil: e.target.value }))}
                  placeholder="Ex: Torodi Centre"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">École / Centre Redéploiement</label>
                <input
                  type="text"
                  value={teacherForm.etablissementRedepoiement}
                  onChange={e => setTeacherForm(p => ({ ...p, etablissementRedepoiement: e.target.value }))}
                  placeholder="Ex: Centre ETAPE ou En attente"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Statut Actuel</label>
                <select
                  value={teacherForm.statut}
                  onChange={e => setTeacherForm(p => ({ ...p, statut: e.target.value as StatutEnseignantDeplace }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {Object.entries(STATUT_ENS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Continuité Solde / Prime</label>
                <select
                  value={teacherForm.continuiteSalaire}
                  onChange={e => setTeacherForm(p => ({ ...p, continuiteSalaire: e.target.value as any }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="ASSUREE">Solde / Pécule Assuré</option>
                  <option value="PRIME_ZONE_DIFF_EN_COURS">Prime Zone Difficile en Cours</option>
                  <option value="SUSPENDUE_ALERTE">Alerte Suspension — À Régulariser</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={teacherForm.besoinSoutienPsy}
                  onChange={e => setTeacherForm(p => ({ ...p, besoinSoutienPsy: e.target.checked }))}
                />
                <span>Besoin soutien psychosocial</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={teacherForm.besoinLogementUrgence}
                  onChange={e => setTeacherForm(p => ({ ...p, besoinLogementUrgence: e.target.checked }))}
                />
                <span>Besoin hébergement urgence</span>
              </label>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Téléphone &amp; Observations</label>
                <SpeechDictationButton
                  size="xs"
                  iconOnly
                  onTranscript={t => setTeacherForm(p => ({ ...p, observations: p.observations ? `${p.observations} ${t}` : t }))}
                />
              </div>
              <input
                type="text"
                value={teacherForm.observations}
                onChange={e => setTeacherForm(p => ({ ...p, observations: e.target.value }))}
                placeholder="Affectation souhaitée, situation familiale, contact..."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black cursor-pointer"
            >
              Enregistrer Statut Enseignant Déplacé
            </button>
          </form>

          {/* LISTE DES ENSEIGNANTS DÉPLACÉS */}
          <div className="xl:col-span-7 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              Registre de Suivi des Enseignants Déplacés ({teachers.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] font-black uppercase text-slate-600 dark:text-slate-300">
                    <th className="py-2.5 px-2.5">Enseignant &amp; Matricule</th>
                    <th className="py-2.5 px-2.5">Origine → Accueil</th>
                    <th className="py-2.5 px-2.5">Statut Redéploiement</th>
                    <th className="py-2.5 px-2.5">Solde &amp; Appuis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {teachers.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-2.5">
                        <div className="font-mono text-[10px] font-bold text-amber-700 dark:text-amber-400">{t.matricule}</div>
                        <div className="font-black text-slate-900 dark:text-white">{t.nomComplet}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.corpsGrade}</div>
                      </td>
                      <td className="py-2.5 px-2.5">
                        <div className="text-slate-800 dark:text-slate-200 font-semibold">
                          {t.ecoleOrigineFermee} ({t.regionOrigine})
                        </div>
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                          → {t.etablissementRedepoiement} ({t.localiteAccueil})
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5">
                        <select
                          value={t.statut}
                          onChange={e => {
                            const next = EsuReferralStorageService.updateDisplacedTeacherStatus(
                              t.id,
                              e.target.value as StatutEnseignantDeplace,
                              undefined,
                              currentUser
                            );
                            setTeachers(next);
                            notify(`Statut mis à jour pour ${t.nomComplet}`);
                          }}
                          className="px-2 py-1 text-[11px] font-bold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        >
                          {Object.entries(STATUT_ENS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>{v}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-2.5 text-[11px]">
                        <div className="font-bold text-slate-800 dark:text-slate-200">{t.continuiteSalaire}</div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {t.besoinSoutienPsy ? 'Soutien Psy · ' : ''}
                          {t.besoinLogementUrgence ? 'Logement requis' : 'Logé'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4 : FICHE DE SAISIE BESOINS EN KITS D'URGENCE                     */}
      {/* ===================================================================== */}
      {activeTab === 'KITS' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <form
            onSubmit={e => {
              e.preventDefault();
              const created = EsuReferralStorageService.addEmergencyKitNeed(
                { ...kitForm, statutLivraison: 'DEMANDE' },
                currentUser
              );
              reloadAll();
              notify(`Demande de kits d'urgence ${created.numeroDemande} transmise.`);
            }}
            className="xl:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3.5"
          >
            <div>
              <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                FICHE BESOINS EN KITS D'URGENCE · F-HUM-KIT
              </div>
              <h2 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                Expression Immédiate des Besoins Matériels &amp; Pédagogiques ESU
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Région DREN *</label>
                <select
                  value={kitForm.region}
                  onChange={e => setKitForm(p => ({ ...p, region: e.target.value }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {REGIONS_NIGER.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Commune *</label>
                <input
                  type="text"
                  required
                  value={kitForm.commune}
                  onChange={e => setKitForm(p => ({ ...p, commune: e.target.value }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">École / Site d'Accueil Cible *</label>
                <input
                  type="text"
                  required
                  value={kitForm.siteOuEtablissement}
                  onChange={e => setKitForm(p => ({ ...p, siteOuEtablissement: e.target.value }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Kits Élèves (Sacs/Cahiers)</label>
                <input
                  type="number"
                  min={0}
                  value={kitForm.kitsElevesQte}
                  onChange={e => setKitForm(p => ({ ...p, kitsElevesQte: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Kits Enseignants</label>
                <input
                  type="number"
                  min={0}
                  value={kitForm.kitsEnseignantsQte}
                  onChange={e => setKitForm(p => ({ ...p, kitsEnseignantsQte: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Tentes ETA 72m²</label>
                <input
                  type="number"
                  min={0}
                  value={kitForm.tentesEta72m2Qte}
                  onChange={e => setKitForm(p => ({ ...p, tentesEta72m2Qte: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Malles Récréatives</label>
                <input
                  type="number"
                  min={0}
                  value={kitForm.mallesRecreativesQte}
                  onChange={e => setKitForm(p => ({ ...p, mallesRecreativesQte: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Kits Dignité / WASH</label>
                <input
                  type="number"
                  min={0}
                  value={kitForm.kitsDigniteWashFillesQte}
                  onChange={e => setKitForm(p => ({ ...p, kitsDigniteWashFillesQte: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Radios Solaires / Kolibri</label>
                <input
                  type="number"
                  min={0}
                  value={kitForm.kitsRadioSolaireKolibriQte}
                  onChange={e => setKitForm(p => ({ ...p, kitsRadioSolaireKolibriQte: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Priorité d'Acheminent</label>
                <select
                  value={kitForm.priorite}
                  onChange={e => setKitForm(p => ({ ...p, priorite: e.target.value as any }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="IMMEDIATE_48H">Urgence Immédiate (&lt; 48h)</option>
                  <option value="HAUTE_7J">Haute Priorité (&lt; 7j)</option>
                  <option value="NORMALE_15J">Dotation Standard (&lt;= 15j)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Partenaire / Canal Logistique</label>
                <input
                  type="text"
                  value={kitForm.partenaireLogistique}
                  onChange={e => setKitForm(p => ({ ...p, partenaireLogistique: e.target.value }))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Justification des besoins</label>
                <SpeechDictationButton
                  size="xs"
                  iconOnly
                  onTranscript={t => setKitForm(p => ({ ...p, justificationBesoins: p.justificationBesoins ? `${p.justificationBesoins} ${t}` : t }))}
                />
              </div>
              <textarea
                rows={2}
                value={kitForm.justificationBesoins}
                onChange={e => setKitForm(p => ({ ...p, justificationBesoins: e.target.value }))}
                placeholder="Ex: Arrivée de 180 élèves PDI ou perte des cahiers suite inondation..."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black cursor-pointer"
            >
              Soumettre Demande de Kits d'Urgence
            </button>
          </form>

          {/* SUIVI LOGISTIQUE DES KITS */}
          <div className="xl:col-span-7 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              Chaîne d'Approvisionnement &amp; Livraison des Kits d'Urgence ({kits.length})
            </h3>
            <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
              {kits.map(k => (
                <div key={k.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {k.numeroDemande} · {k.dateDemande} · {k.region} / {k.commune}
                      </div>
                      <div className="text-xs font-black text-slate-900 dark:text-white mt-0.5">
                        {k.siteOuEtablissement}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        Logistique : {k.partenaireLogistique}
                      </div>
                    </div>
                    <select
                      value={k.statutLivraison}
                      onChange={e => {
                        const next = EsuReferralStorageService.updateKitDeliveryStatus(
                          k.id,
                          e.target.value as StatutLivraisonKit,
                          currentUser
                        );
                        setKits(next);
                        notify(`Statut livraison ${k.numeroDemande} mis à jour.`);
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      {Object.entries(STATUT_KIT_LABELS).map(([val, lbl]) => (
                        <option key={val} value={val}>{lbl}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px] font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    <div>Élèves: {k.kitsElevesQte}</div>
                    <div>Profs: {k.kitsEnseignantsQte}</div>
                    <div>ETA: {k.tentesEta72m2Qte}</div>
                    <div>Malles: {k.mallesRecreativesQte}</div>
                    <div>WASH: {k.kitsDigniteWashFillesQte}</div>
                    <div>Radio: {k.kitsRadioSolaireKolibriQte}</div>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    {k.justificationBesoins}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5 : RÉFÉRENCEMENT ACTION SOCIALE & SANTÉ (FICHE STRUCTURÉE)       */}
      {/* ===================================================================== */}
      {activeTab === 'TRANSFERT_SS' && (
        <FicheTransfertSocialSante
          currentUser={currentUser}
          preselectedSchool={contextSchool.nom}
          preselectedRegion={contextSchool.region}
          preselectedCommune={contextSchool.commune}
        />
      )}
    </div>
  );
};
