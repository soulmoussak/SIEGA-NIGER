// Module SIG Communes et Villages Scolaires du Niger - SIGEA MEN
// Visualisation sur carte interactive des 256 communes du Niger avec découpage des villages
// et rattachement aux infrastructures scolaires (écoles primaires, collèges CEG, lycées, medersas)
// Interface de saisie DREN pour mise à jour des coordonnées GPS et capacités d'accueil

import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Globe2,
  Building2,
  GraduationCap,
  BookOpen,
  Utensils,
  Droplets,
  Zap,
  Search,
  Filter,
  Layers,
  Compass,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Download,
  Printer,
  ChevronRight,
  ShieldCheck,
  Save,
  X,
  Users,
  Building,
  RefreshCw,
  PlusCircle,
  Eye,
  Crosshair
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { D3CouvertureCartographie } from '../sig/D3CouvertureCartographie';
import { TableauBesoinsUrgentsView } from '../sig/TableauBesoinsUrgentsView';
import {
  COMMUNES_NIGER_DATA,
  CommuneNiger,
  VillageScolaire,
  TOTAL_COMMUNES_COUNT,
  TOTAL_DEPARTEMENTS_COUNT,
  TOTAL_REGIONS_COUNT
} from '../../data/communesNigerData';
import { AuditLogger } from '../../services/auditLogger';

// Coordonnées de référence des 8 chefs-lieux régionaux
const REGIONAL_CENTROIDS: Record<string, { lat: number; lng: number; x: number; y: number }> = {
  Niamey: { lat: 13.5116, lng: 2.1254, x: 120, y: 390 },
  Tillabéri: { lat: 14.2071, lng: 1.4542, x: 80, y: 340 },
  Dosso: { lat: 13.0490, lng: 3.1937, x: 170, y: 410 },
  Tahoua: { lat: 14.8888, lng: 5.2692, x: 260, y: 300 },
  Maradi: { lat: 13.5000, lng: 7.1017, x: 370, y: 390 },
  Zinder: { lat: 13.8072, lng: 8.9881, x: 470, y: 380 },
  Diffa: { lat: 13.3154, lng: 12.6113, x: 680, y: 400 },
  Agadez: { lat: 16.9706, lng: 7.9899, x: 430, y: 170 }
};

// Fonction de projection cartographique WGS84 -> SVG (820 x 480)
const projectCoordinates = (lat: number, lng: number) => {
  const minLat = 11.4;
  const maxLat = 22.0;
  const minLng = 0.0;
  const maxLng = 16.2;
  const x = Math.max(35, Math.min(785, ((lng - minLng) / (maxLng - minLng)) * 745 + 35));
  const y = Math.max(35, Math.min(445, 480 - (((lat - minLat) / (maxLat - minLat)) * 410 + 35)));
  return { x: Math.round(x), y: Math.round(y) };
};

interface ModuleSIGCommunesVillagesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleSIGCommunesVillages: React.FC<ModuleSIGCommunesVillagesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Données des 256 communes du Niger avec état dynamique local
  const [communesList, setCommunesList] = useState<CommuneNiger[]>(() => COMMUNES_NIGER_DATA);

  // Onglet actif : CARTE, D3_COUVERTURE, BESOINS_URGENTS, VILLAGES, INFRASTRUCTURES, MAJ_DREN
  const [activeTab, setActiveTab] = useState<'CARTE' | 'D3_COUVERTURE' | 'BESOINS_URGENTS' | 'VILLAGES' | 'INFRASTRUCTURES' | 'MAJ_DREN'>('CARTE');

  // Sélection & Filtres
  const [selectedCommuneCode, setSelectedCommuneCode] = useState<string>('COM-NIA-01');
  const [selectedVillageIndex, setSelectedVillageIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [selectedTypeCommune, setSelectedTypeCommune] = useState<string>('TOUS');
  const [selectedTypeEcole, setSelectedTypeEcole] = useState<string>('TOUS');
  const [filterCantineOnly, setFilterCantineOnly] = useState(false);
  const [filterPointEauOnly, setFilterPointEauOnly] = useState(false);
  const [filterSolaireOnly, setFilterSolaireOnly] = useState(false);

  // Modal de saisie DREN
  const [isDrenModalOpen, setIsDrenModalOpen] = useState(false);
  const [editingCommune, setEditingCommune] = useState<CommuneNiger | null>(null);
  const [editingVillage, setEditingVillage] = useState<VillageScolaire | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'sig_maj_dren') {
      setActiveTab('MAJ_DREN');
      const c = communesList.find(item => item.codeCommune === selectedCommuneCode) || communesList[0];
      setEditingCommune(c);
      setEditingVillage(c.villagesPrincipaux[0] || null);
    } else if (activeSubModule === 'sig_villages') {
      setActiveTab('VILLAGES');
    } else if (activeSubModule === 'sig_infrastructures') {
      setActiveTab('INFRASTRUCTURES');
    } else if (activeSubModule === 'sig_besoins_urgents' || activeSubModule === 'sig_zones_blanches_table') {
      setActiveTab('BESOINS_URGENTS');
    } else if (activeSubModule === 'sig_d3_couverture' || activeSubModule === 'sig_zones_blanches') {
      setActiveTab('D3_COUVERTURE');
    } else if (activeSubModule === 'sig_carte') {
      setActiveTab('CARTE');
    }
  }, [activeSubModule, selectedCommuneCode, communesList]);

  // Formulaire de saisie DREN
  const [formLat, setFormLat] = useState<number>(13.5116);
  const [formLng, setFormLng] = useState<number>(2.1254);
  const [formCapacite, setFormCapacite] = useState<number>(500);
  const [formEffectif, setFormEffectif] = useState<number>(450);
  const [formSallesDur, setFormSallesDur] = useState<number>(8);
  const [formSallesPaillotes, setFormSallesPaillotes] = useState<number>(2);
  const [formCantine, setFormCantine] = useState<boolean>(true);
  const [formPointEau, setFormPointEau] = useState<boolean>(true);
  const [formSolaire, setFormSolaire] = useState<boolean>(true);
  const [formAgentNom, setFormAgentNom] = useState<string>(`${currentUser.prenom} ${currentUser.nom}`);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Commune active
  const selectedCommune = useMemo(() => {
    return communesList.find(c => c.codeCommune === selectedCommuneCode) || communesList[0];
  }, [communesList, selectedCommuneCode]);

  // Filtrage des 256 communes
  const filteredCommunes = useMemo(() => {
    return communesList.filter(c => {
      const matchesSearch =
        c.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.chefLieu.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.departement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.codeCommune.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.villagesPrincipaux.some(v => v.nom.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesRegion = selectedRegion === 'TOUTES' || c.region === selectedRegion;
      const matchesType = selectedTypeCommune === 'TOUS' || c.type === selectedTypeCommune;

      const matchesEcole =
        selectedTypeEcole === 'TOUS' ||
        c.villagesPrincipaux.some(v => v.typesEcoles.includes(selectedTypeEcole as any));

      const matchesCantine = !filterCantineOnly || c.villagesPrincipaux.some(v => v.statutCantine);
      const matchesPointEau = !filterPointEauOnly || c.villagesPrincipaux.some(v => v.statutPointEau);
      const matchesSolaire = !filterSolaireOnly || c.villagesPrincipaux.some(v => v.statutSolaire);

      return (
        matchesSearch &&
        matchesRegion &&
        matchesType &&
        matchesEcole &&
        matchesCantine &&
        matchesPointEau &&
        matchesSolaire
      );
    });
  }, [
    communesList,
    searchQuery,
    selectedRegion,
    selectedTypeCommune,
    selectedTypeEcole,
    filterCantineOnly,
    filterPointEauOnly,
    filterSolaireOnly
  ]);

  // Statistiques agrégées du SIG
  const statsSIG = useMemo(() => {
    const totalCommunes = filteredCommunes.length;
    let totalEcoles = 0;
    let totalEleves = 0;
    let totalVillages = 0;
    let totalCantines = 0;
    let totalPointsEau = 0;
    let totalSolaire = 0;

    filteredCommunes.forEach(c => {
      totalEcoles += c.nombreEtablissementsTotal;
      totalEleves += c.effectifElevesCommune;
      totalVillages += c.villagesPrincipaux.length;
      c.villagesPrincipaux.forEach(v => {
        if (v.statutCantine) totalCantines++;
        if (v.statutPointEau) totalPointsEau++;
        if (v.statutSolaire) totalSolaire++;
      });
    });

    return {
      totalCommunes,
      totalEcoles,
      totalEleves,
      totalVillages,
      totalCantines,
      totalPointsEau,
      totalSolaire
    };
  }, [filteredCommunes]);

  // Ouvrir le formulaire de mise à jour DREN
  const handleOpenDrenModal = (commune: CommuneNiger, villageIndex: number = 0) => {
    const v = commune.villagesPrincipaux[villageIndex] || commune.villagesPrincipaux[0];
    setEditingCommune(commune);
    setEditingVillage(v);
    setFormLat(v.latitude || commune.latitude || 13.51);
    setFormLng(v.longitude || commune.longitude || 2.12);
    setFormCapacite(v.capaciteAccueil || Math.round(v.effectifTotalEleves * 1.15));
    setFormEffectif(v.effectifTotalEleves);
    setFormSallesDur(v.nombreSalles || Math.max(3, Math.ceil(v.effectifTotalEleves / 45)));
    setFormSallesPaillotes(v.nombreSallesPaillotes || 1);
    setFormCantine(v.statutCantine);
    setFormPointEau(v.statutPointEau);
    setFormSolaire(v.statutSolaire);
    setFormAgentNom(`${currentUser.prenom} ${currentUser.nom}`);
    setIsDrenModalOpen(true);
  };

  // Enregistrer la mise à jour DREN
  const handleSaveDrenUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCommune || !editingVillage) return;

    const updatedDate = new Date().toLocaleDateString('fr-FR');

    setCommunesList(prev =>
      prev.map(c => {
        if (c.codeCommune !== editingCommune.codeCommune) return c;

        const updatedVillages = c.villagesPrincipaux.map(v => {
          if (v.codeVillage !== editingVillage.codeVillage) return v;
          return {
            ...v,
            latitude: formLat,
            longitude: formLng,
            capaciteAccueil: formCapacite,
            effectifTotalEleves: formEffectif,
            nombreSalles: formSallesDur,
            nombreSallesPaillotes: formSallesPaillotes,
            statutCantine: formCantine,
            statutPointEau: formPointEau,
            statutSolaire: formSolaire,
            derniereMajDren: updatedDate,
            agentMajDren: formAgentNom
          };
        });

        return {
          ...c,
          villagesPrincipaux: updatedVillages
        };
      })
    );

    // Enregistrement d'audit WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `MISE_A_JOUR_SIG_DREN_${editingCommune.codeCommune}`,
      entite: 'SIG_INFRASTRUCTURE_SCOLAIRE',
      entiteId: `${editingCommune.codeCommune}_${editingVillage.codeVillage}`,
      baseLegaleConcernee: 'Arrêté N° 0117/MEN Titre IV & Loi 98-12',
      donneesApres: JSON.stringify({
        commune: editingCommune.nom,
        village: editingVillage.nom,
        lat: formLat,
        lng: formLng,
        capacite: formCapacite,
        effectif: formEffectif,
        cantine: formCantine,
        eau: formPointEau,
        solaire: formSolaire
      }),
      statut: 'SUCCES'
    });

    setIsDrenModalOpen(false);
    showToast(
      `Coordonnées GPS et capacités d'accueil du village ${editingVillage.nom} (${editingCommune.nom}) mis à jour avec succès par la DREN.`
    );
  };

  // Export GeoJSON
  const handleExportGeoJSON = () => {
    const geojsonData = {
      type: 'FeatureCollection',
      features: filteredCommunes.map(c => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [c.longitude, c.latitude]
        },
        properties: {
          code: c.codeCommune,
          nom: c.nom,
          type: c.type,
          region: c.region,
          departement: c.departement,
          dren: c.drenRattachement,
          icep: c.icepRattachement,
          etablissementsTotal: c.nombreEtablissementsTotal,
          eleves: c.effectifElevesCommune,
          enseignants: c.effectifEnseignants,
          tauxScolarisation: c.tauxScolarisation,
          tauxMaintienFilles: c.tauxMaintienFilles,
          villages: c.villagesPrincipaux
        }
      }))
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(geojsonData, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `SIG_256_COMMUNES_NIGER_${Date.now()}.geojson`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      {onNavigateToModule && (
        <ModuleInterconnectionBar
          currentModuleId="SIG_COMMUNES_VILLAGES"
          currentUser={currentUser}
          activeSubMenuLabel={activeSubModule}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* En-tête Principal du Module SIG */}
      <div className={`p-6 rounded-2xl border shadow-xs transition-colors ${theme.colors.bgSurface} ${theme.colors.border}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
                SIG National Républicain · 256 Communes
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Découpage Territorial & Infrastructures Scolaires
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              SIG Communes, Villages & Rattachement Scolaire
            </h2>
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              Visualisation cartographique interactive des 256 communes du Niger, découpage des villages scolaires,
              rattachement administratif aux 8 DREN et 36 ICEP, et guichet de télédéclaration pour la mise à jour
              déconcentrée des coordonnées GPS et capacités d'accueil.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setActiveTab('MAJ_DREN');
                handleOpenDrenModal(selectedCommune, selectedVillageIndex);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs flex items-center gap-2 transition cursor-pointer hover:opacity-95"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <Edit3 className="w-4 h-4" />
              <span>Saisie DREN (GPS & Capacités)</span>
            </button>

            <button
              onClick={handleExportGeoJSON}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Export GeoJSON SIG</span>
            </button>
          </div>
        </div>

        {/* Chiffres Clés Synthétiques */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5 pt-5 border-t border-slate-200">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Communes Actives</span>
            <div className="text-lg font-black text-slate-900 mt-0.5">{statsSIG.totalCommunes} / {TOTAL_COMMUNES_COUNT}</div>
            <span className="text-[10px] text-slate-500">8 Régions · 67 Dépt.</span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[10px] uppercase font-bold text-blue-700 block">Établissements</span>
            <div className="text-lg font-black text-blue-900 mt-0.5">{statsSIG.totalEcoles.toLocaleString('fr-FR')}</div>
            <span className="text-[10px] text-blue-600">Prim., Collèges, Lycées</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Effectif Élèves</span>
            <div className="text-lg font-black text-emerald-900 mt-0.5">{(statsSIG.totalEleves / 1000000).toFixed(2)}M</div>
            <span className="text-[10px] text-emerald-600">Apprenants répertoriés</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[10px] uppercase font-bold text-amber-700 block">Cantines PAM/État</span>
            <div className="text-lg font-black text-amber-900 mt-0.5">{statsSIG.totalCantines} Villages</div>
            <span className="text-[10px] text-amber-600">Rations 750 Kcal</span>
          </div>

          <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200">
            <span className="text-[10px] uppercase font-bold text-cyan-700 block">Points d'Eau Solaires</span>
            <div className="text-lg font-black text-cyan-900 mt-0.5">{statsSIG.totalPointsEau} Forages</div>
            <span className="text-[10px] text-cyan-600">Programme WASH</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[10px] uppercase font-bold text-purple-700 block">Énergie Solaire</span>
            <div className="text-lg font-black text-purple-900 mt-0.5">{statsSIG.totalSolaire} Sites</div>
            <span className="text-[10px] text-purple-600">Kits Kolibri & Salles</span>
          </div>
        </div>
      </div>

      {/* Barre d'Onglets Principale des Sous-Modules SIG */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('CARTE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CARTE'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>1. Carte Interactive des 256 Communes ({filteredCommunes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('D3_COUVERTURE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'D3_COUVERTURE'
              ? 'border-red-600 text-red-700 bg-red-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4 text-red-600" />
          <span>2. Cartographie D3.js : Couverture & Zones Blanches</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-red-100 text-red-800 font-black">
            D3.js
          </span>
        </button>

        <button
          onClick={() => setActiveTab('BESOINS_URGENTS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'BESOINS_URGENTS'
              ? 'border-red-600 text-red-700 bg-red-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>3. Tableau des Besoins Urgents & Alertes DREN</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-red-100 text-red-800 font-black">
            Zones Blanches
          </span>
        </button>

        <button
          onClick={() => setActiveTab('VILLAGES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'VILLAGES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="w-4 h-4 text-blue-600" />
          <span>4. Découpage des Villages Scolaires ({statsSIG.totalVillages})</span>
        </button>

        <button
          onClick={() => setActiveTab('INFRASTRUCTURES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'INFRASTRUCTURES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <GraduationCap className="w-4 h-4 text-purple-600" />
          <span>5. Rattachement & Établissements ({statsSIG.totalEcoles.toLocaleString('fr-FR')})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('MAJ_DREN');
            handleOpenDrenModal(selectedCommune, selectedVillageIndex);
          }}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'MAJ_DREN'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Edit3 className="w-4 h-4 text-amber-600" />
          <span>6. Saisie DREN (GPS & Capacités)</span>
          <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-100 text-amber-800 font-bold">
            Guichet
          </span>
        </button>
      </div>

      {/* Barre de Filtres Multi-critères */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Rechercher commune, village, chef-lieu..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-emerald-500 font-medium"
            />
          </div>

          <div>
            <select
              value={selectedRegion}
              onChange={e => setSelectedRegion(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white"
            >
              <option value="TOUTES">Toutes les 8 Régions (256 Communes)</option>
              <option value="Agadez">Agadez (15 Communes)</option>
              <option value="Diffa">Diffa (12 Communes)</option>
              <option value="Dosso">Dosso (43 Communes)</option>
              <option value="Maradi">Maradi (45 Communes)</option>
              <option value="Niamey">Niamey (5 Arrondissements)</option>
              <option value="Tahoua">Tahoua (43 Communes)</option>
              <option value="Tillabéri">Tillabéri (43 Communes)</option>
              <option value="Zinder">Zinder (50 Communes)</option>
            </select>
          </div>

          <div>
            <select
              value={selectedTypeCommune}
              onChange={e => setSelectedTypeCommune(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white"
            >
              <option value="TOUS">Tous Types (Urbaines & Rurales)</option>
              <option value="URBAINE">Communes Urbaines</option>
              <option value="RURALE">Communes Rurales</option>
            </select>
          </div>

          <div>
            <select
              value={selectedTypeEcole}
              onChange={e => setSelectedTypeEcole(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white"
            >
              <option value="TOUS">Toutes Infrastructures</option>
              <option value="PRIMAIRE">Écoles Primaires</option>
              <option value="COLLEGE">Collèges (CEG)</option>
              <option value="LYCEE">Lycées</option>
              <option value="MEDERSA">Medersas Franco-Arabes</option>
              <option value="CENTRE_AENF">Centres AENF</option>
            </select>
          </div>
        </div>

        {/* Boutons à bascule rapides pour infrastructures vitales */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs font-semibold">
          <span className="text-slate-500 text-[11px] font-bold">Filtres Rapides :</span>

          <button
            onClick={() => setFilterCantineOnly(!filterCantineOnly)}
            className={`px-3 py-1 rounded-lg border flex items-center gap-1.5 transition cursor-pointer ${
              filterCantineOnly ? 'bg-amber-100 border-amber-300 text-amber-900 font-bold' : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 text-amber-600" />
            Cantine Active
          </button>

          <button
            onClick={() => setFilterPointEauOnly(!filterPointEauOnly)}
            className={`px-3 py-1 rounded-lg border flex items-center gap-1.5 transition cursor-pointer ${
              filterPointEauOnly ? 'bg-cyan-100 border-cyan-300 text-cyan-900 font-bold' : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 text-cyan-600" />
            Point d'Eau Potable
          </button>

          <button
            onClick={() => setFilterSolaireOnly(!filterSolaireOnly)}
            className={`px-3 py-1 rounded-lg border flex items-center gap-1.5 transition cursor-pointer ${
              filterSolaireOnly ? 'bg-purple-100 border-purple-300 text-purple-900 font-bold' : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-purple-600" />
            Énergie Solaire
          </button>

          {(searchQuery || selectedRegion !== 'TOUTES' || selectedTypeCommune !== 'TOUS' || selectedTypeEcole !== 'TOUS' || filterCantineOnly || filterPointEauOnly || filterSolaireOnly) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedRegion('TOUTES');
                setSelectedTypeCommune('TOUS');
                setSelectedTypeEcole('TOUS');
                setFilterCantineOnly(false);
                setFilterPointEauOnly(false);
                setFilterSolaireOnly(false);
              }}
              className="text-[11px] text-rose-600 hover:underline ml-auto font-bold cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </div>

      {/* VUE 1 : CARTE INTERACTIVE SVG ET INSPECTEUR */}
      {activeTab === 'CARTE' && (
      <div className="space-y-4">
        {/* Bannière d'accès direct au Moteur Cartographique D3.js */}
        <div className="bg-gradient-to-r from-red-600/10 via-amber-600/10 to-emerald-600/10 border border-red-200/80 rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-red-600 text-white rounded-xl shadow-xs shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div>
              <span className="text-xs font-black text-slate-900 block">
                Nouveau : Moteur Cartographique D3.js — Analyse de Couverture & Zones Blanches
              </span>
              <span className="text-[11px] text-slate-600">
                Visualisez la couverture territoriale, détectez les déserts scolaires et priorisez les financements de remplacement de paillotes et forages.
              </span>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('D3_COUVERTURE')}
            className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer shadow-xs shrink-0"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Ouvrir l'Analyse D3.js</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Panneau Gauche : Carte Interactive SVG Haute Fidélité du Niger (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-700" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Carte Interactive des 256 Communes du Niger
              </h3>
            </div>
            <span className="text-[11px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
              {filteredCommunes.length} Communes affichées
            </span>
          </div>

          {/* SVG Map Container */}
          <div className="relative bg-slate-900 rounded-xl overflow-hidden border border-slate-800 p-3 flex items-center justify-center min-h-[460px]">
            <svg
              viewBox="0 0 820 480"
              className="w-full h-auto select-none"
              style={{ filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.4))' }}
            >
              <defs>
                <radialGradient id="sahelGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#065f46" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#064e3b" stopOpacity="0.05" />
                </radialGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              {/* Fond désertique Sahélien */}
              <rect width="820" height="480" fill="#0f172a" rx="8" />

              {/* Repères des 8 Régions en polygones stylisés du Niger */}
              {/* Région Agadez (Nord immense) */}
              <polygon
                points="240,60 580,50 620,180 520,240 380,240 280,220"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
                className="transition-opacity hover:opacity-80 cursor-pointer"
                onClick={() => setSelectedRegion('Agadez')}
              />
              <text x="430" y="140" fill="#64748b" fontSize="12" fontWeight="bold" textAnchor="middle">
                AGADEZ (15 Communes)
              </text>

              {/* Région Diffa (Est / Lac Tchad) */}
              <polygon
                points="620,180 780,200 770,390 620,410 590,320 620,260"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
                className="transition-opacity hover:opacity-80 cursor-pointer"
                onClick={() => setSelectedRegion('Diffa')}
              />
              <text x="680" y="320" fill="#64748b" fontSize="11" fontWeight="bold" textAnchor="middle">
                DIFFA (12)
              </text>

              {/* Région Zinder */}
              <polygon
                points="460,260 590,260 620,410 440,410 440,340"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
                className="transition-opacity hover:opacity-80 cursor-pointer"
                onClick={() => setSelectedRegion('Zinder')}
              />
              <text x="510" y="350" fill="#64748b" fontSize="11" fontWeight="bold" textAnchor="middle">
                ZINDER (50)
              </text>

              {/* Région Maradi */}
              <polygon
                points="340,280 440,280 440,410 320,410 330,340"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
                className="transition-opacity hover:opacity-80 cursor-pointer"
                onClick={() => setSelectedRegion('Maradi')}
              />
              <text x="380" y="360" fill="#64748b" fontSize="11" fontWeight="bold" textAnchor="middle">
                MARADI (45)
              </text>

              {/* Région Tahoua */}
              <polygon
                points="240,220 380,240 340,280 320,410 210,400 210,290"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
                className="transition-opacity hover:opacity-80 cursor-pointer"
                onClick={() => setSelectedRegion('Tahoua')}
              />
              <text x="280" y="310" fill="#64748b" fontSize="11" fontWeight="bold" textAnchor="middle">
                TAHOUA (43)
              </text>

              {/* Région Dosso */}
              <polygon
                points="140,360 210,360 210,440 130,440"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
                className="transition-opacity hover:opacity-80 cursor-pointer"
                onClick={() => setSelectedRegion('Dosso')}
              />
              <text x="170" y="410" fill="#64748b" fontSize="10" fontWeight="bold" textAnchor="middle">
                DOSSO (43)
              </text>

              {/* Région Tillabéri (Ouest / Fleuve Niger) */}
              <polygon
                points="40,260 210,260 170,360 110,420 40,360"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
                className="transition-opacity hover:opacity-80 cursor-pointer"
                onClick={() => setSelectedRegion('Tillabéri')}
              />
              <text x="100" y="310" fill="#64748b" fontSize="11" fontWeight="bold" textAnchor="middle">
                TILLABÉRI (43)
              </text>

              {/* Niamey (Arrondissements) */}
              <circle
                cx="120"
                cy="390"
                r="18"
                fill="#065f46"
                stroke="#10b981"
                strokeWidth="2"
                className="animate-pulse cursor-pointer"
                onClick={() => setSelectedRegion('Niamey')}
              />
              <text x="120" y="420" fill="#10b981" fontSize="10" fontWeight="bold" textAnchor="middle">
                Niamey
              </text>

              {/* Tracé symbolique du Fleuve Niger */}
              <path
                d="M 50,290 Q 90,350 120,390 T 160,450"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="4 2"
                opacity="0.8"
              />

              {/* Rendu des points de Communes filtrées */}
              {filteredCommunes.map((commune) => {
                const pos = projectCoordinates(commune.latitude, commune.longitude);
                const posX = pos.x;
                const posY = pos.y;
                const isSelected = commune.codeCommune === selectedCommune.codeCommune;
                const isUrbaine = commune.type === 'URBAINE';

                return (
                  <g
                    key={commune.codeCommune}
                    className="cursor-pointer transition-transform hover:scale-125"
                    onClick={() => {
                      setSelectedCommuneCode(commune.codeCommune);
                      setSelectedVillageIndex(0);
                    }}
                  >
                    {/* Anneau de sélection */}
                    {isSelected && (
                      <circle
                        cx={posX}
                        cy={posY}
                        r="10"
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="2"
                        className="animate-ping"
                      />
                    )}

                    {/* Marqueur de commune */}
                    <circle
                      cx={posX}
                      cy={posY}
                      r={isSelected ? 6 : isUrbaine ? 4.5 : 3.5}
                      fill={
                        isSelected
                          ? '#f59e0b'
                          : isUrbaine
                          ? '#10b981'
                          : '#38bdf8'
                      }
                      stroke="#ffffff"
                      strokeWidth={isSelected ? 2 : 1}
                    />

                    {/* Étiquette pour la commune active */}
                    {isSelected && (
                      <g>
                        <rect
                          x={posX - 40}
                          y={posY - 26}
                          width="80"
                          height="18"
                          rx="4"
                          fill="#0f172a"
                          stroke="#f59e0b"
                          strokeWidth="1"
                        />
                        <text
                          x={posX}
                          y={posY - 14}
                          fill="#ffffff"
                          fontSize="9"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {commune.nom}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Légende flottante */}
            <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-xs p-2.5 rounded-lg border border-slate-700 text-[10px] space-y-1 text-slate-300">
              <div className="font-bold text-white mb-1">Légende Cartographique</div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                <span>Commune Urbaine ({communesList.filter(c => c.type === 'URBAINE').length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block"></span>
                <span>Commune Rurale ({communesList.filter(c => c.type === 'RURALE').length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                <span>Commune Sélectionnée</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-sky-500 inline-block"></span>
                <span>Fleuve Niger</span>
              </div>
            </div>
          </div>

          {/* Liste compacte des communes filtrées avec sélection rapide */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 block">
              Sélection Rapide des Communes ({filteredCommunes.length}) :
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 border border-slate-200 rounded-xl bg-slate-50">
              {filteredCommunes.map(c => {
                const isSelected = c.codeCommune === selectedCommune.codeCommune;
                return (
                  <button
                    key={c.codeCommune}
                    onClick={() => {
                      setSelectedCommuneCode(c.codeCommune);
                      setSelectedVillageIndex(0);
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-800 text-white border-emerald-900 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {c.nom} ({c.region})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Panneau Droit : Fiche Détaillée de la Commune & Découpage des Villages (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Carte d'Identité Territoriale de la Commune */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                    {selectedCommune.codeCommune}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    selectedCommune.type === 'URBAINE' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'
                  }`}>
                    Commune {selectedCommune.type}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {selectedCommune.nom}
                </h3>
                <span className="text-xs text-slate-500">
                  Chef-Lieu : <strong>{selectedCommune.chefLieu}</strong> · {selectedCommune.superficieKm2} km²
                </span>
              </div>

              <button
                onClick={() => handleOpenDrenModal(selectedCommune, selectedVillageIndex)}
                className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer transition shadow-2xs"
                title="Mettre à jour les coordonnées et capacités (DREN)"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>

            {/* Rattachements Institutionnels Déconcentrés */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Tutelle Régionale</span>
                <span className="font-bold text-slate-900">{selectedCommune.drenRattachement}</span>
                <span className="text-[10px] text-slate-500 block">Région de {selectedCommune.region}</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Inspection Pédagogique</span>
                <span className="font-bold text-slate-900">{selectedCommune.icepRattachement}</span>
                <span className="text-[10px] text-slate-500 block">Dépt. {selectedCommune.departement}</span>
              </div>
            </div>

            {/* Ratios & Statistiques Éducatives de la Commune */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
              <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-700 block">Établissements</span>
                <span className="text-base font-black text-emerald-900">{selectedCommune.nombreEtablissementsTotal}</span>
              </div>
              <div className="p-2 rounded-xl bg-blue-50 border border-blue-200">
                <span className="text-[10px] font-bold text-blue-700 block">Élèves Inscrits</span>
                <span className="text-base font-black text-blue-900">{selectedCommune.effectifElevesCommune.toLocaleString('fr-FR')}</span>
              </div>
              <div className="p-2 rounded-xl bg-purple-50 border border-purple-200">
                <span className="text-[10px] font-bold text-purple-700 block">Enseignants</span>
                <span className="text-base font-black text-purple-900">{selectedCommune.effectifEnseignants}</span>
              </div>
            </div>

            {/* Taux de scolarisation & parité */}
            <div className="space-y-1.5 pt-1 text-xs">
              <div className="flex items-center justify-between font-bold">
                <span className="text-slate-600">Taux Brut de Scolarisation (TBS) :</span>
                <span className="text-emerald-700 font-mono">{selectedCommune.tauxScolarisation}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-emerald-600 h-2 rounded-full"
                  style={{ width: `${Math.min(100, selectedCommune.tauxScolarisation)}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between font-bold pt-1">
                <span className="text-slate-600">Taux de Maintien des Filles :</span>
                <span className="text-purple-700 font-mono">{selectedCommune.tauxMaintienFilles}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full"
                  style={{ width: `${Math.min(100, selectedCommune.tauxMaintienFilles)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Découpage des Villages Scolaires & Infrastructures Rattachées */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-emerald-700" />
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Villages & Infrastructures Rattachées ({selectedCommune.villagesPrincipaux.length})
                </h4>
              </div>
              <span className="text-[10px] font-bold text-slate-500">
                Coord. GPS & Capacités
              </span>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {selectedCommune.villagesPrincipaux.map((village, vIdx) => {
                const isCurrentVillage = vIdx === selectedVillageIndex;
                const capacite = village.capaciteAccueil || Math.round(village.effectifTotalEleves * 1.15);
                const tauxOccup = Math.round((village.effectifTotalEleves / capacite) * 100);

                return (
                  <div
                    key={village.codeVillage}
                    onClick={() => setSelectedVillageIndex(vIdx)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer space-y-2.5 ${
                      isCurrentVillage
                        ? 'bg-amber-50/70 border-amber-300 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded">
                            {village.codeVillage}
                          </span>
                          <span className="text-xs font-black text-slate-900">
                            {village.nom}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          {village.nombreEcoles} École(s) · {village.effectifTotalEleves} Élèves inscrits
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDrenModal(selectedCommune, vIdx);
                        }}
                        className="px-2 py-1 rounded-md text-[10px] font-bold bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3 text-amber-700" />
                        Maj DREN
                      </button>
                    </div>

                    {/* Types d'établissements dans ce village */}
                    <div className="flex flex-wrap gap-1">
                      {village.typesEcoles.map((t, idx) => (
                        <span
                          key={idx}
                          className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* Coordonnées & Capacité d'accueil */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div className="bg-white p-2 rounded-lg border border-slate-200">
                        <span className="text-[9px] uppercase font-bold text-slate-500 block">Coordonnées GPS</span>
                        <span className="font-mono font-bold text-slate-800">
                          {village.latitude?.toFixed(4)}° N, {village.longitude?.toFixed(4)}° E
                        </span>
                      </div>

                      <div className="bg-white p-2 rounded-lg border border-slate-200">
                        <span className="text-[9px] uppercase font-bold text-slate-500 block">Capacité / Salles</span>
                        <span className="font-bold text-slate-800">
                          {capacite} places ({tauxOccup}%) · {village.nombreSalles || 6} salles
                        </span>
                      </div>
                    </div>

                    {/* Équipements vitaux */}
                    <div className="flex items-center gap-3 text-[10px] pt-1 font-semibold text-slate-600">
                      <span className={`flex items-center gap-1 ${village.statutCantine ? 'text-amber-700 font-bold' : 'text-slate-400'}`}>
                        <Utensils className="w-3 h-3" /> Cantine {village.statutCantine ? 'Active' : 'Non'}
                      </span>
                      <span className={`flex items-center gap-1 ${village.statutPointEau ? 'text-cyan-700 font-bold' : 'text-slate-400'}`}>
                        <Droplets className="w-3 h-3" /> Forage {village.statutPointEau ? 'Oui' : 'Non'}
                      </span>
                      <span className={`flex items-center gap-1 ${village.statutSolaire ? 'text-purple-700 font-bold' : 'text-slate-400'}`}>
                        <Zap className="w-3 h-3" /> Solaire {village.statutSolaire ? 'Oui' : 'Non'}
                      </span>
                    </div>

                    {village.derniereMajDren && (
                      <div className="text-[9px] text-slate-500 italic pt-0.5">
                        Dernière mise à jour DREN le {village.derniereMajDren} par {village.agentMajDren}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      </div>
      )}

      {/* VUE D3 : CARTOGRAPHIE INTERACTIVE D3.JS COUVERTURE & ZONES BLANCHES */}
      {activeTab === 'D3_COUVERTURE' && (
        <D3CouvertureCartographie
          communes={communesList}
          selectedCommuneCode={selectedCommuneCode}
          onSelectCommune={(code) => {
            setSelectedCommuneCode(code);
            setSelectedVillageIndex(0);
          }}
          onOpenDrenEdit={(c) => handleOpenDrenModal(c, 0)}
          onSwitchToBesoinsUrgents={() => setActiveTab('BESOINS_URGENTS')}
          userRole={currentUser.role}
        />
      )}

      {/* VUE 3 : TABLEAU DES BESOINS URGENTS & ALERTES DREN (ZONES BLANCHES) */}
      {activeTab === 'BESOINS_URGENTS' && (
        <TableauBesoinsUrgentsView
          communes={communesList}
          currentUser={currentUser}
          onSelectCommune={(code) => {
            setSelectedCommuneCode(code);
            setSelectedVillageIndex(0);
            setActiveTab('CARTE');
          }}
          onOpenDrenEdit={(c) => handleOpenDrenModal(c, 0)}
        />
      )}

      {/* VUE 3 : DÉCOUPAGE COMPLET DES VILLAGES SCOLAIRES */}
      {activeTab === 'VILLAGES' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Building className="w-5 h-5 text-blue-700" />
                  Répertoire Exhaustif des Villages Scolaires ({filteredCommunes.reduce((acc, c) => acc + c.villagesPrincipaux.length, 0)} sites)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Découpage territorial, rattachement communal et infrastructures vitales de proximité (WASH, Cantines, Énergie Solaire).
                </p>
              </div>
              <span className="text-xs font-mono font-bold bg-blue-50 text-blue-800 px-3 py-1 rounded-lg border border-blue-200 self-start">
                {filteredCommunes.length} communes filtrées
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Village / Code</th>
                    <th className="py-2.5 px-3">Commune & Région</th>
                    <th className="py-2.5 px-3">Infrastructures</th>
                    <th className="py-2.5 px-3">Élèves / Capacité</th>
                    <th className="py-2.5 px-3">Coordonnées GPS</th>
                    <th className="py-2.5 px-3 text-center">Cantine</th>
                    <th className="py-2.5 px-3 text-center">Point Eau</th>
                    <th className="py-2.5 px-3 text-center">Solaire</th>
                    <th className="py-2.5 px-3 text-right">Action DREN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredCommunes.flatMap(commune =>
                    commune.villagesPrincipaux.map((v, vIdx) => {
                      const capacite = v.capaciteAccueil || Math.round(v.effectifTotalEleves * 1.15);
                      const occupation = Math.round((v.effectifTotalEleves / capacite) * 100);
                      return (
                        <tr key={v.codeVillage} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-slate-900">
                            <div className="font-bold">{v.nom}</div>
                            <span className="text-[10px] font-mono text-slate-400">{v.codeVillage}</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-800">{commune.nom}</div>
                            <span className="text-[10px] text-slate-500">Région de {commune.region} ({commune.departement})</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex flex-wrap gap-1">
                              {v.typesEcoles.map((t, idx) => (
                                <span key={idx} className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                  {t}
                                </span>
                              ))}
                            </div>
                            <span className="text-[10px] text-slate-500 mt-0.5 block">{v.nombreEcoles} école(s) · {v.nombreSalles || 6} salles</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900">{v.effectifTotalEleves} / {capacite} places</div>
                            <div className="w-24 bg-slate-100 rounded-full h-1.5 mt-1 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${occupation > 100 ? 'bg-rose-500' : occupation > 85 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                style={{ width: `${Math.min(100, occupation)}%` }}
                              />
                            </div>
                            <span className="text-[9px] text-slate-400">{occupation}% occupation</span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                            {v.latitude?.toFixed(4)}° N<br/>{v.longitude?.toFixed(4)}° E
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {v.statutCantine ? (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Oui</span>
                            ) : (
                              <span className="text-slate-300 font-bold">—</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {v.statutPointEau ? (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-100 text-cyan-800">Forage</span>
                            ) : (
                              <span className="text-slate-300 font-bold">—</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {v.statutSolaire ? (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">Solaire</span>
                            ) : (
                              <span className="text-slate-300 font-bold">—</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => {
                                setSelectedCommuneCode(commune.codeCommune);
                                handleOpenDrenModal(commune, vIdx);
                              }}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition cursor-pointer"
                            >
                              Modifier DREN
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VUE 3 : RATTACHEMENT & INFRASTRUCTURES SCOLAIRES */}
      {activeTab === 'INFRASTRUCTURES' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Établissements Rattachés</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{statsSIG.totalEcoles.toLocaleString('fr-FR')}</div>
              <span className="text-[11px] text-slate-600 mt-0.5 block">Sur les 256 Communes du Niger</span>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Cantines Scolaires Actives</span>
              <div className="text-2xl font-black text-amber-900 mt-1">{statsSIG.totalCantines} Sites</div>
              <span className="text-[11px] text-amber-700 mt-0.5 block">Programme Nutrition & PAM</span>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Accès Eau Potable WASH</span>
              <div className="text-2xl font-black text-cyan-900 mt-1">{statsSIG.totalPointsEau} Forages</div>
              <span className="text-[11px] text-cyan-700 mt-0.5 block">Couverture forages & bornes</span>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">Électrification Solaire</span>
              <div className="text-2xl font-black text-purple-900 mt-1">{statsSIG.totalSolaire} Kits</div>
              <span className="text-[11px] text-purple-700 mt-0.5 block">Serveurs Kolibri & Lumière</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-emerald-700" />
              Matrice de Rattachement Éducatif & Capacitaire par Commune
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredCommunes.slice(0, 24).map(c => (
                <div key={c.codeCommune} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 transition space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{c.nom}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 font-bold">{c.codeCommune}</span>
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Tutelle : <strong>{c.drenRattachement}</strong> · {c.icepRattachement}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 pt-1 text-center text-[10px]">
                    <div className="p-1 rounded bg-white border border-slate-200">
                      <span className="text-slate-400 block">Écoles</span>
                      <strong className="text-slate-900">{c.nombreEtablissementsTotal}</strong>
                    </div>
                    <div className="p-1 rounded bg-white border border-slate-200">
                      <span className="text-slate-400 block">Élèves</span>
                      <strong className="text-slate-900">{c.effectifElevesCommune.toLocaleString('fr-FR')}</strong>
                    </div>
                    <div className="p-1 rounded bg-white border border-slate-200">
                      <span className="text-slate-400 block">Enseignants</span>
                      <strong className="text-slate-900">{c.effectifEnseignants}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VUE 4 : GUICHET DE SAISIE DÉCONCENTRÉE DREN */}
      {activeTab === 'MAJ_DREN' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  Habilitation DREN Déconcentrée
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Mise à jour officielle des coordonnées GPS & Capacités d'accueil
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900 mt-1">
                Guichet de Télédéclaration et Mise à Jour DREN
              </h3>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
              Agent connecté : {currentUser.prenom} {currentUser.nom} ({currentUser.role})
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-800 block">1. Choisir la Commune du Niger :</span>
              <div className="max-h-96 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-slate-50">
                {filteredCommunes.map(c => (
                  <button
                    key={c.codeCommune}
                    onClick={() => {
                      setSelectedCommuneCode(c.codeCommune);
                      setSelectedVillageIndex(0);
                      handleOpenDrenModal(c, 0);
                    }}
                    className={`w-full p-2.5 text-left text-xs transition cursor-pointer flex items-center justify-between ${
                      c.codeCommune === selectedCommune.codeCommune
                        ? 'bg-amber-100 font-bold text-amber-950'
                        : 'hover:bg-white text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{c.nom}</div>
                      <span className="text-[10px] text-slate-500">{c.region} · {c.departement}</span>
                    </div>
                    <span className="text-[10px] font-mono">{c.codeCommune}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <span className="text-xs font-bold text-slate-800 block">
                2. Village & Établissement sélectionné dans {selectedCommune.nom} :
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedCommune.villagesPrincipaux.map((v, vIdx) => (
                  <div
                    key={v.codeVillage}
                    onClick={() => {
                      setSelectedVillageIndex(vIdx);
                      handleOpenDrenModal(selectedCommune, vIdx);
                    }}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-amber-400 cursor-pointer transition space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-xs text-slate-900">{v.nom}</strong>
                      <span className="text-[10px] font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">{v.codeVillage}</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      GPS : {v.latitude}° N, {v.longitude}° E
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Capacité : {v.capaciteAccueil || 500} places · {v.effectifTotalEleves} élèves
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDrenModal(selectedCommune, vIdx);
                      }}
                      className="w-full py-1.5 rounded-lg text-xs font-bold text-white transition cursor-pointer flex items-center justify-center gap-1.5"
                      style={{ backgroundColor: theme.colors.accentPrimary }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Modifier Coordonnées & Capacités
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Saisie & Télédéclaration DREN (Coordonnées GPS & Capacités d'Accueil) */}
      {isDrenModalOpen && editingCommune && editingVillage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-100 text-amber-800">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Mise à Jour DREN · Coordonnées & Capacités d'Accueil
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Commune de {editingCommune.nom} · Village {editingVillage.nom} ({editingVillage.codeVillage})
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsDrenModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDrenUpdate} className="p-6 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
                <strong>Habilitation DREN ({editingCommune.drenRattachement}) :</strong> Cette mise à jour
                actualise directement la cartographie SIG républicaine et les capacités d'accueil officielles du
                système éducatif national pour les affectations d'élèves et de maîtres.
              </div>

              {/* Coordonnées Géographiques GPS */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Crosshair className="w-3.5 h-3.5 text-emerald-700" />
                    Coordonnées GPS Décimales (WGS84)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      // Simuler détection GPS réelle sur le terrain
                      setFormLat(+(editingCommune.latitude! + (Math.random() * 0.04 - 0.02)).toFixed(4));
                      setFormLng(+(editingCommune.longitude! + (Math.random() * 0.04 - 0.02)).toFixed(4));
                    }}
                    className="text-[10px] text-emerald-700 hover:underline font-bold cursor-pointer"
                  >
                    Détecter Point Terrain Actuel
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block mb-1">Latitude (°N)</span>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      value={formLat}
                      onChange={e => setFormLat(+e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg font-mono font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block mb-1">Longitude (°E)</span>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      value={formLng}
                      onChange={e => setFormLng(+e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Capacités d'accueil & Effectifs */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-700" />
                  Capacités d'Accueil & Salles de Classe
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-1">Capacité Places</span>
                    <input
                      type="number"
                      min="50"
                      max="3000"
                      required
                      value={formCapacite}
                      onChange={e => setFormCapacite(+e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-1">Effectif Actuel</span>
                    <input
                      type="number"
                      min="10"
                      max="3000"
                      required
                      value={formEffectif}
                      onChange={e => setFormEffectif(+e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-1">Salles en Dur</span>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      required
                      value={formSallesDur}
                      onChange={e => setFormSallesDur(+e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-1">Salles Paillotes</span>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      required
                      value={formSallesPaillotes}
                      onChange={e => setFormSallesPaillotes(+e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Équipements de Viabilité */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-800 block">
                  Équipements & Réseaux de Viabilité
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formCantine}
                      onChange={e => setFormCantine(e.target.checked)}
                      className="rounded text-emerald-600"
                    />
                    <span className="font-bold text-slate-700">Cantine PAM</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formPointEau}
                      onChange={e => setFormPointEau(e.target.checked)}
                      className="rounded text-cyan-600"
                    />
                    <span className="font-bold text-slate-700">Forage / Eau</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formSolaire}
                      onChange={e => setFormSolaire(e.target.checked)}
                      className="rounded text-purple-600"
                    />
                    <span className="font-bold text-slate-700">Électrif. Solaire</span>
                  </label>
                </div>
              </div>

              {/* Agent DREN Déclarant */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[10px] text-slate-500 block mb-1">Agent DREN Inspecteur / Déclarant</span>
                <input
                  type="text"
                  required
                  value={formAgentNom}
                  onChange={e => setFormAgentNom(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg font-medium"
                />
              </div>

              {/* Boutons d'Action */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsDrenModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-700 hover:bg-slate-100 border border-slate-300 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-white font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer hover:opacity-95"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  <Save className="w-4 h-4" />
                  <span>Enregistrer la Mise à Jour DREN</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
