import React, { useState, useMemo } from 'react';
import {
  CloudRain,
  AlertTriangle,
  MapPin,
  Waves,
  ShieldAlert,
  CheckCircle2,
  PhoneCall,
  Radio,
  Tent,
  FileText,
  Download,
  Filter,
  Search,
  Bell,
  RefreshCw,
  Compass,
  ArrowRight,
  TrendingUp,
  Activity,
  Send,
  Building,
  School,
  PlusCircle,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';
import { GlobalTableExportButton } from '../common/GlobalTableExportButton';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { AuditLogger } from '../../services/auditLogger';

interface ModuleGeoVeilleUrgencesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export type VigilanceLevel = 'VERTE' | 'JAUNE' | 'ORANGE' | 'ROUGE';

export interface HydrologicStation {
  id: string;
  nomBalise: string;
  coursDeau: string;
  region: string;
  debitActuelM3s: number;
  coteActuelleMetres: number;
  coteAlerteMetres: number;
  coteDangerMetres: number;
  tendance: 'HAUSSE' | 'STABLE' | 'BAISSE';
  vigilance: VigilanceLevel;
  ecolesMenaceesImmediates: number;
  elevesImpactes: number;
}

export interface FloodRiskSchool {
  id: string;
  code: string;
  nom: string;
  region: string;
  departement: string;
  commune: string;
  proximiteCoursDeau: string;
  distanceMetres: number;
  niveauVulnerabilite: 'EXTREME' | 'ELEVE' | 'MOYEN';
  elevesTotal: number;
  classesPaillotes: number;
  etaZoneRepli: string;
  pointFocalNom?: string;
  pointFocalTel?: string;
  tentesEtaAllouees?: number;
  statutProtocole: 'NORMAL' | 'PRE-ALERTE' | 'EVACUATION_ORDONNEE' | 'REPLI_EFFECTUE';
}

export const ModuleGeoVeilleUrgences: React.FC<ModuleGeoVeilleUrgencesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'CARTE_HYDRO' | 'ALERTES_PREDICTIVES' | 'PROTOCOLES_ACTION'>('CARTE_HYDRO');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTriggeringAlert, setIsTriggeringAlert] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals saisie terrain
  const [isNewSchoolModalOpen, setIsNewSchoolModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<HydrologicStation | null>(null);
  const [stCote, setStCote] = useState(0);
  const [stDebit, setStDebit] = useState(0);
  const [stTendance, setStTendance] = useState<'HAUSSE' | 'STABLE' | 'BAISSE'>('HAUSSE');
  const [stVigilance, setStVigilance] = useState<VigilanceLevel>('ORANGE');

  // Formulaire nouvelle école menacée
  const [nsNom, setNsNom] = useState('');
  const [nsCode, setNsCode] = useState('ECO-TIL-NEW');
  const [nsRegion, setNsRegion] = useState('Tillabéri');
  const [nsDept, setNsDept] = useState('Kollo');
  const [nsCommune, setNsCommune] = useState('Kollo');
  const [nsCoursEau, setNsCoursEau] = useState('Fleuve Niger');
  const [nsDistance, setNsDistance] = useState(65);
  const [nsEleves, setNsEleves] = useState(320);
  const [nsPaillotes, setNsPaillotes] = useState(2);
  const [nsEtaZone, setNsEtaZone] = useState('');
  const [nsFocalNom, setNsFocalNom] = useState('');
  const [nsFocalTel, setNsFocalTel] = useState('+227 96 ');
  const [nsTentes, setNsTentes] = useState(4);
  const [nsVuln, setNsVuln] = useState<'EXTREME' | 'ELEVE' | 'MOYEN'>('ELEVE');

  // Synchronisation avec activeSubModule
  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'geo_carte') setActiveTab('CARTE_HYDRO');
    else if (activeSubModule === 'geo_alertes') setActiveTab('ALERTES_PREDICTIVES');
    else if (activeSubModule === 'geo_protocoles') setActiveTab('PROTOCOLES_ACTION');
  }, [activeSubModule]);

  // Stations Hydrologiques du Niger (ABN & Direction de la Météorologie Nationale)
  const [hydrologicStations, setHydrologicStations] = useState<HydrologicStation[]>([
    {
      id: 'STA-NIA-01',
      nomBalise: 'Station Niamey-Goudel (Fleuve Niger)',
      coursDeau: 'Fleuve Niger',
      region: 'Niamey',
      debitActuelM3s: 2150,
      coteActuelleMetres: 5.82,
      coteAlerteMetres: 5.30,
      coteDangerMetres: 6.20,
      tendance: 'HAUSSE',
      vigilance: 'ORANGE',
      ecolesMenaceesImmediates: 14,
      elevesImpactes: 5400
    },
    {
      id: 'STA-TIL-01',
      nomBalise: 'Station Tillabéri-Kandadji',
      coursDeau: 'Fleuve Niger (Amont)',
      region: 'Tillabéri',
      debitActuelM3s: 2340,
      coteActuelleMetres: 6.15,
      coteAlerteMetres: 5.50,
      coteDangerMetres: 6.40,
      tendance: 'HAUSSE',
      vigilance: 'ORANGE',
      ecolesMenaceesImmediates: 22,
      elevesImpactes: 6800
    },
    {
      id: 'STA-MAR-01',
      nomBalise: 'Station Goulbi de Maradi (Madarounfa)',
      coursDeau: 'Goulbi N\'Maradi',
      region: 'Maradi',
      debitActuelM3s: 480,
      coteActuelleMetres: 4.10,
      coteAlerteMetres: 3.50,
      coteDangerMetres: 4.50,
      tendance: 'STABLE',
      vigilance: 'JAUNE',
      ecolesMenaceesImmediates: 8,
      elevesImpactes: 2350
    },
    {
      id: 'STA-DOS-01',
      nomBalise: 'Station Malanville-Gaya',
      coursDeau: 'Fleuve Niger (Aval)',
      region: 'Dosso',
      debitActuelM3s: 2480,
      coteActuelleMetres: 6.30,
      coteAlerteMetres: 6.00,
      coteDangerMetres: 6.80,
      tendance: 'HAUSSE',
      vigilance: 'ORANGE',
      ecolesMenaceesImmediates: 11,
      elevesImpactes: 3900
    },
    {
      id: 'STA-DIF-01',
      nomBalise: 'Station Komadougou Yobé (Diffa)',
      coursDeau: 'Bassin du Lac Tchad / Komadougou',
      region: 'Diffa',
      debitActuelM3s: 290,
      coteActuelleMetres: 3.80,
      coteAlerteMetres: 3.90,
      coteDangerMetres: 4.40,
      tendance: 'STABLE',
      vigilance: 'JAUNE',
      ecolesMenaceesImmediates: 5,
      elevesImpactes: 1650
    },
    {
      id: 'STA-ZIN-01',
      nomBalise: 'Station Kori Tarka (Tanout-Belbédji)',
      coursDeau: 'Kori Éphémère Tarka',
      region: 'Zinder',
      debitActuelM3s: 110,
      coteActuelleMetres: 1.90,
      coteAlerteMetres: 2.80,
      coteDangerMetres: 3.50,
      tendance: 'BAISSE',
      vigilance: 'VERTE',
      ecolesMenaceesImmediates: 2,
      elevesImpactes: 450
    }
  ]);

  // Écoles en zone de vulnérabilité hydrologique
  const [riskSchools, setRiskSchools] = useState<FloodRiskSchool[]>([
    {
      id: 'ESC-001',
      code: 'ECO-NIA-GOUDEL-2',
      nom: 'École Primaire Goudel 2 (Berge)',
      region: 'Niamey',
      departement: 'Arrondissement 1',
      commune: 'Niamey 1',
      proximiteCoursDeau: 'Fleuve Niger',
      distanceMetres: 45,
      niveauVulnerabilite: 'EXTREME',
      elevesTotal: 480,
      classesPaillotes: 3,
      etaZoneRepli: 'CEG Gamkalley (Bâtiment R+1)',
      statutProtocole: 'EVACUATION_ORDONNEE'
    },
    {
      id: 'ESC-002',
      code: 'ECO-TIL-AYOROU',
      nom: 'Complexe Scolaire Île d\'Ayorou',
      region: 'Tillabéri',
      departement: 'Ayorou',
      commune: 'Ayorou',
      proximiteCoursDeau: 'Lit Majeur Fleuve',
      distanceMetres: 20,
      niveauVulnerabilite: 'EXTREME',
      elevesTotal: 340,
      classesPaillotes: 4,
      etaZoneRepli: 'Espace Tentes Hangar Préfecture Ayorou',
      statutProtocole: 'EVACUATION_ORDONNEE'
    },
    {
      id: 'ESC-003',
      code: 'CEG-DOS-GAYA',
      nom: 'CEG Gaya Fluvial (Secteur 3)',
      region: 'Dosso',
      departement: 'Gaya',
      commune: 'Gaya',
      proximiteCoursDeau: 'Bras du Fleuve Niger',
      distanceMetres: 110,
      niveauVulnerabilite: 'ELEVE',
      elevesTotal: 620,
      classesPaillotes: 0,
      etaZoneRepli: 'Lycée Professionnel Gaya (Plateau)',
      statutProtocole: 'PRE-ALERTE'
    },
    {
      id: 'ESC-004',
      code: 'ECO-MAR-SOUMA',
      nom: 'École Soumarana (Kori Maradi)',
      region: 'Maradi',
      departement: 'Madarounfa',
      commune: 'Madarounfa',
      proximiteCoursDeau: 'Lit du Goulbi',
      distanceMetres: 80,
      niveauVulnerabilite: 'ELEVE',
      elevesTotal: 510,
      classesPaillotes: 2,
      etaZoneRepli: 'Centre d’Accueil Mission Catholique',
      statutProtocole: 'PRE-ALERTE'
    },
    {
      id: 'ESC-005',
      code: 'ECO-DIF-KOMA',
      nom: 'École Primaire de Chétimari',
      region: 'Diffa',
      departement: 'Diffa',
      commune: 'Chétimari',
      proximiteCoursDeau: 'Komadougou Yobé',
      distanceMetres: 130,
      niveauVulnerabilite: 'MOYEN',
      elevesTotal: 290,
      classesPaillotes: 1,
      etaZoneRepli: 'Hangar Communal Chétimari',
      statutProtocole: 'NORMAL'
    }
  ]);

  // Déclenchement automatique d'un protocole d'urgence
  const handleTriggerEmergencyProtocol = (school: FloodRiskSchool) => {
    setIsTriggeringAlert(true);

    setTimeout(() => {
      setRiskSchools(prev => prev.map(s => {
        if (s.id === school.id) {
          return {
            ...s,
            statutProtocole: 'EVACUATION_ORDONNEE'
          };
        }
        return s;
      }));
      setIsTriggeringAlert(false);
      setToastMessage(`Ordre d'évacuation préventive activé pour ${school.nom}. SMS d'alerte diffusés.`);
    }, 700);
  };

  const handleSaveRiskSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nsNom.trim() || !nsEtaZone.trim()) {
      setToastMessage('Veuillez renseigner le nom de l’école et la zone de repli ETA.');
      return;
    }
    const created: FloodRiskSchool = {
      id: `ESC-${Date.now().toString().slice(-4)}`,
      code: nsCode.trim() || `ECO-${nsRegion.slice(0, 3).toUpperCase()}`,
      nom: nsNom.trim(),
      region: nsRegion,
      departement: nsDept.trim(),
      commune: nsCommune.trim(),
      proximiteCoursDeau: nsCoursEau.trim(),
      distanceMetres: Number(nsDistance),
      niveauVulnerabilite: nsVuln,
      elevesTotal: Number(nsEleves),
      classesPaillotes: Number(nsPaillotes),
      etaZoneRepli: nsEtaZone.trim(),
      pointFocalNom: nsFocalNom.trim() || `${currentUser.prenom} ${currentUser.nom}`,
      pointFocalTel: nsFocalTel.trim(),
      tentesEtaAllouees: Number(nsTentes),
      statutProtocole: nsVuln === 'EXTREME' ? 'PRE-ALERTE' : 'NORMAL'
    };
    setRiskSchools(prev => [created, ...prev]);
    setIsNewSchoolModalOpen(false);
    setNsNom('');
    setNsEtaZone('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DECLARATION_ECOLE_MENACEE_HYDRO',
      entite: 'GEO_VEILLE_URGENCES',
      entiteId: created.code,
      donneesApres: JSON.stringify(created)
    });
    setToastMessage(`École ${created.nom} (${created.elevesTotal} élèves) ajoutée avec ${created.tentesEtaAllouees} tentes ETA.`);
  };

  const handleSaveStationReading = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStation) return;
    setHydrologicStations(prev => prev.map(st =>
      st.id === editingStation.id
        ? { ...st, coteActuelleMetres: Number(stCote), debitActuelM3s: Number(stDebit), tendance: stTendance, vigilance: stVigilance }
        : st
    ));
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'MISE_A_JOUR_BALISE_HYDRO',
      entite: 'STATION_ABN',
      entiteId: editingStation.id,
      donneesApres: JSON.stringify({ cote: stCote, debit: stDebit, vigilance: stVigilance, tendance: stTendance })
    });
    setToastMessage(`Relevé balise ${editingStation.nomBalise} mis à jour (${stCote} m · Vigilance ${stVigilance}).`);
    setEditingStation(null);
  };

  // Génération de l'Arrêté Officiel d'Évacuation Préventive
  const handleGenerateEvacuationDecree = async (school: FloodRiskSchool) => {
    try {
      await MinisterialPdfSecurityService.generateSecurePdf({
        titre: `ORDRE RÉGALIEN D'ÉVACUATION PRÉVENTIVE & PROTECTION SCOLAIRE`,
        referenceActe: `ARR-URG-CRUE-${school.code}-2026`,
        signataireNom: `${currentUser.prenom} ${currentUser.nom}`,
        signataireTitre: currentUser.roleLibelle || 'Cellule Nationale de Crise Hydrométéorologique',
        dateEmission: new Date().toISOString().split('T')[0],
        classificationNiveau: 'OFFICIEL_CABINET',
        entiteEmettrice: 'Direction Générale des Établissements & Cellule de Veille Inondations',
        resumeContenu: `Vu la Loi 98-12 d'orientation du système éducatif nigérien, vu le bulletin d'alerte hydrométéorologique de l'Autorité du Bassin du Niger (ABN), instruction formelle est donnée pour l'établissement ${school.nom} (${school.region}) de procéder à l'évacuation immédiate de ${school.elevesTotal} élèves vers la zone de repli : ${school.etaZoneRepli}.`,
        donneesTableau: {
          colonnes: ['Mesure d’Urgence', 'Responsable Désigné', 'Délai d’Exécution'],
          lignes: [
            ['Cessation des cours sur site inondable', 'Chef d’Établissement', 'Immédiat (T0)'],
            ['Transfert des élèves vers la Zone de Repli (ETA)', 'COGES & Sécurité Civile', 'Sous 2 heures'],
            ['Mise sous scellés étanches des registres & examens', 'Censeur / Directeur', 'Sous 3 heures'],
            ['Activation de la diffusion des cours radio FM', 'DREN & Radio Régionale', 'Dès le lendemain 08h00']
          ]
        }
      });
      setToastMessage('Arrêté ministériel d’évacuation généré avec succès en format PDF certifié.');
    } catch (e) {
      console.error(e);
      setToastMessage('Erreur lors de la génération de l’arrêté.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast de confirmation */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-rose-500 flex items-center gap-3 animate-bounce">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      {onNavigateToModule && (
        <ModuleInterconnectionBar
          currentModuleId="URGENCES_HYDRO_CLIMAT"
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* Bannière Alerte Hydrologique */}
      <div 
        className="rounded-2xl p-6 text-white shadow-xl relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #0369a1 50%, #991b1b 100%)'
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-400/30">
              <Waves className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
              GÉO-VEILLE HYDROMÉTÉOROLOGIQUE & RÉSILIENCE SAHÉLIENNE
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Géo-Veille Inondations & Urgences Scolaires
            </h1>
            <p className="text-slate-200 text-sm max-w-3xl leading-relaxed">
              Surveillance continue des bassins fluviaux (Fleuve Niger, Goulbi de Maradi, Komadougou Yobé) et alertes prédictives en direct pour protéger les élèves, déclencher les protocoles d'évacuation préventive et déployer les Espaces Temporaires d'Apprentissage (ETA).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('ALERTES_PREDICTIVES')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg transition-transform active:scale-95"
            >
              <AlertTriangle className="w-4 h-4 fill-slate-950" />
              <span>Consulter les Alertes en Cours</span>
            </button>
          </div>
        </div>

        {/* 4 Indicateurs Clés de Risque */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div>
            <div className="text-xs text-slate-300 font-medium">Niveau d'Alerte Actuel</div>
            <div className="text-xl md:text-2xl font-black text-amber-400 mt-1">ORANGE (Crue)</div>
            <div className="text-[11px] text-rose-300 font-semibold mt-0.5">Niamey, Tillabéri, Gaya</div>
          </div>
          <div>
            <div className="text-xs text-slate-300 font-medium">Écoles en Zone Submersible</div>
            <div className="text-xl md:text-2xl font-black text-white mt-1">62 Établissements</div>
            <div className="text-[11px] text-slate-300 font-medium mt-0.5">Lit majeur & koris</div>
          </div>
          <div>
            <div className="text-xs text-slate-300 font-medium">Élèves sous Surveillance</div>
            <div className="text-xl md:text-2xl font-black text-rose-300 mt-1">20 500 Élèves</div>
            <div className="text-[11px] text-slate-200 font-medium mt-0.5">Plans de repli prêts</div>
          </div>
          <div>
            <div className="text-xs text-slate-300 font-medium">Espaces Temporaires (ETA)</div>
            <div className="text-xl md:text-2xl font-black text-emerald-300 mt-1">45 Sites Actifs</div>
            <div className="text-[11px] text-emerald-200 font-medium mt-0.5">Kits tentes & radio FM</div>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 ">
        <button
          onClick={() => setActiveTab('CARTE_HYDRO')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${
            activeTab === 'CARTE_HYDRO'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Waves className="w-4 h-4" />
          <span>Balises Hydrologiques & Débits</span>
        </button>

        <button
          onClick={() => setActiveTab('ALERTES_PREDICTIVES')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${
            activeTab === 'ALERTES_PREDICTIVES'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-300" />
          <span>Établissements en Zone Menacée ({riskSchools.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('PROTOCOLES_ACTION')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${
            activeTab === 'PROTOCOLES_ACTION'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Tent className="w-4 h-4" />
          <span>Espaces Temporaires (ETA) & Continuité Radio</span>
        </button>
      </div>

      {/* CONTENU ONGLET 1 : BALISES HYDROLOGIQUES */}
      {activeTab === 'CARTE_HYDRO' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {hydrologicStations.map(st => (
              <div
                key={st.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs"
              >
                <div className="flex items-start justify-between">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                    st.vigilance === 'ROUGE' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 animate-pulse' :
                    st.vigilance === 'ORANGE' ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300' :
                    st.vigilance === 'JAUNE' ? 'bg-yellow-100 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-300' :
                    'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}>
                    Vigilance {st.vigilance}
                  </span>

                  <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600" />
                    {st.region}
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-base">
                    {st.nomBalise}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Cours d'eau : {st.coursDeau}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px]">Cote Actuelle :</span>
                    <div className="font-black text-base text-slate-900 dark:text-white">
                      {st.coteActuelleMetres.toFixed(2)} m
                    </div>
                    <div className="text-[10px] text-slate-500">Alerte : {st.coteAlerteMetres} m</div>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px]">Débit Fluvial :</span>
                    <div className="font-black text-base text-cyan-600 dark:text-cyan-400">
                      {st.debitActuelM3s} m³/s
                    </div>
                    <div className="text-[10px] text-amber-600 font-semibold">Tendance : {st.tendance}</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
                  <span>{st.ecolesMenaceesImmediates} écoles · <span className="text-rose-600">{st.elevesImpactes.toLocaleString('fr-FR')} él.</span></span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStation(st);
                      setStCote(st.coteActuelleMetres);
                      setStDebit(st.debitActuelM3s);
                      setStTendance(st.tendance);
                      setStVigilance(st.vigilance);
                    }}
                    className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-amber-950 text-amber-700 dark:text-amber-300 text-[11px] font-bold cursor-pointer"
                  >
                    Relevé Balise
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : ÉTABLISSEMENTS MENACÉS & ACTIONS */}
      {activeTab === 'ALERTES_PREDICTIVES' && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Établissements en Zone de Submersion Immédiate
              </h3>
              <p className="text-xs text-slate-500">
                Protocole de fermeture préventive et transfert automatique vers les Espaces Temporaires (ETA).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsNewSchoolModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Déclarer École Menacée & ETA</span>
              </button>
              <GlobalTableExportButton
                variant="compact"
                filename={`SIGEA_ECOLES_ZONE_INONDABLE_${new Date().toISOString().split('T')[0]}`}
                title="Établissements en Zone de Submersion Immédiate · Cellule de Crise Hydrométéorologique"
                subtitle="Rapport Préventif d'Urgence · Décret N° 2021-349/PRN"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Établissement</th>
                  <th className="py-2.5 px-3">Localisation</th>
                  <th className="py-2.5 px-3">Distance Eau</th>
                  <th className="py-2.5 px-3">Effectifs & Paillotes</th>
                  <th className="py-2.5 px-3">Zone de Repli (ETA)</th>
                  <th className="py-2.5 px-3">Statut Protocole</th>
                  <th className="py-2.5 px-3 text-right">Ordre Légal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {riskSchools.map(sch => (
                  <tr key={sch.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900 dark:text-white">{sch.nom}</div>
                      <div className="text-[10px] font-mono text-slate-400">{sch.code}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-700 dark:text-slate-300">{sch.region}</div>
                      <div className="text-[10px] text-slate-500">{sch.commune}</div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-rose-600 dark:text-rose-400">
                      {sch.distanceMetres} m du lit
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{sch.elevesTotal} élèves</div>
                      {sch.classesPaillotes > 0 && (
                        <div className="text-[10px] text-amber-600 font-bold">
                          {sch.classesPaillotes} paillotes vulnérables
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                      {sch.etaZoneRepli}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        sch.statutProtocole === 'EVACUATION_ORDONNEE' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 animate-pulse' :
                        sch.statutProtocole === 'PRE-ALERTE' ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300' :
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {sch.statutProtocole.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {sch.statutProtocole !== 'EVACUATION_ORDONNEE' ? (
                          <button
                            onClick={() => handleTriggerEmergencyProtocol(sch)}
                            disabled={isTriggeringAlert}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] shadow-xs"
                          >
                            Ordonner Évacuation
                          </button>
                        ) : (
                          <button
                            onClick={() => handleGenerateEvacuationDecree(sch)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px]"
                          >
                            <FileText className="w-3.5 h-3.5 text-amber-400" />
                            <span>Arrêté PDF</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : ESPACES TEMPORAIRES (ETA) & CONTINUITÉ */}
      {activeTab === 'PROTOCOLES_ACTION' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex items-center gap-2">
              <Tent className="w-5 h-5 text-amber-600" />
              <h3 className="font-black text-slate-900 dark:text-white text-base">
                Dispositif Espaces Temporaires d'Apprentissage (ETA)
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              En cas d'inondation majeure ou de crue fluviale, le Ministère déploie des tentes climatisées prépositionnées avec latrines mobiles d'urgence et kits scolaires de secours.
            </p>
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between font-bold">
                <span>Stock National Tentes ETA UNICEF :</span>
                <span className="text-emerald-600">320 Tentes disponibles</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between font-bold">
                <span>Kits Pédagogiques d'Urgence en Boîte :</span>
                <span className="text-emerald-600">12 500 Malles sécurisées</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-cyan-600" />
              <h3 className="font-black text-slate-900 dark:text-white text-base">
                Continuité Pédagogique par Radio FM Éducative
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Diffusion programmée des programmes officiels (Français, Mathématiques, Sciences, Langues Nationales) via le réseau des radios communautaires et la Voix du Sahel.
            </p>
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between font-bold">
                <span>Fréquences Partenaires Actives :</span>
                <span className="text-cyan-600">168 Radios Communautaires</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between font-bold">
                <span>Postes Récepteurs Solaires Distribués :</span>
                <span className="text-cyan-600">4 800 Postes aux COGES</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DÉCLARER ÉCOLE MENACÉE & ZONE ETA */}
      {isNewSchoolModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Déclarer une École Menacée & Pré-affecter un ETA</h3>
              <button onClick={() => setIsNewSchoolModalOpen(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveRiskSchool} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nom de l'Établissement *</label>
                  <input type="text" required value={nsNom} onChange={(e) => setNsNom(e.target.value)} placeholder="Ex: EP Saga Berge" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Code UEI</label>
                  <input type="text" value={nsCode} onChange={(e) => setNsCode(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Région</label>
                  <select value={nsRegion} onChange={(e) => setNsRegion(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                    {['Niamey', 'Tillabéri', 'Dosso', 'Maradi', 'Diffa', 'Tahoua', 'Zinder', 'Agadez'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Commune</label>
                  <input type="text" value={nsCommune} onChange={(e) => setNsCommune(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cours d'eau / Kori</label>
                  <input type="text" value={nsCoursEau} onChange={(e) => setNsCoursEau(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Distance Lit Majeur (m)</label>
                  <input type="number" min={1} value={nsDistance} onChange={(e) => setNsDistance(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Élèves Impactés</label>
                  <input type="number" min={1} value={nsEleves} onChange={(e) => setNsEleves(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Vulnérabilité & Tentes ETA</label>
                  <div className="flex gap-2">
                    <select value={nsVuln} onChange={(e) => setNsVuln(e.target.value as any)} className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                      <option value="EXTREME">EXTRÊME</option>
                      <option value="ELEVE">ÉLEVÉ</option>
                      <option value="MOYEN">MOYEN</option>
                    </select>
                    <input type="number" min={0} value={nsTentes} onChange={(e) => setNsTentes(Number(e.target.value))} title="Tentes ETA" className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Site de Repli ETA Désigné *</label>
                  <input type="text" required value={nsEtaZone} onChange={(e) => setNsEtaZone(e.target.value)} placeholder="Ex: Hangar Plateau Kollo / 4 Tentes UNICEF" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Point Focal Sécurité (Acteur)</label>
                  <input type="text" value={nsFocalNom} onChange={(e) => setNsFocalNom(e.target.value)} placeholder={`${currentUser.prenom} ${currentUser.nom}`} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Téléphone d'Urgence</label>
                  <input type="text" value={nsFocalTel} onChange={(e) => setNsFocalTel(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewSchoolModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">Enregistrer Alerte & ETA</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RELEVÉ BALISE HYDROLOGIQUE */}
      {editingStation && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">Relevé Balise · {editingStation.nomBalise}</h3>
              <button onClick={() => setEditingStation(null)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveStationReading} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cote Actuelle (m)</label>
                  <input type="number" step="0.01" value={stCote} onChange={(e) => setStCote(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Débit Fluvial (m³/s)</label>
                  <input type="number" step="10" value={stDebit} onChange={(e) => setStDebit(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tendance</label>
                  <select value={stTendance} onChange={(e) => setStTendance(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                    <option value="HAUSSE">HAUSSE</option>
                    <option value="STABLE">STABLE</option>
                    <option value="BAISSE">BAISSE</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Niveau Vigilance</label>
                  <select value={stVigilance} onChange={(e) => setStVigilance(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                    <option value="VERTE">VERTE</option>
                    <option value="JAUNE">JAUNE</option>
                    <option value="ORANGE">ORANGE</option>
                    <option value="ROUGE">ROUGE</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingStation(null)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-amber-600 text-white font-bold cursor-pointer">Mettre à Jour</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
