import React, { useState, useMemo } from 'react';
import { 
  MapPin, 
  Heart, 
  Stethoscope, 
  PhoneCall, 
  Building2, 
  Compass, 
  Search, 
  Filter, 
  Download, 
  AlertCircle, 
  CheckCircle2, 
  Navigation, 
  ShieldCheck, 
  PlusCircle, 
  ExternalLink,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';
import { useSahelianTheme } from '../../../context/ThemeContext';
import { ETABLISSEMENTS_DETAILLES_DATA } from '../../../data/etablissementsDetailData';

interface EtablissementCarteItem {
  id: string;
  nom: string;
  codeUEI: string;
  type: string;
  region: string;
  commune: string;
  village: string;
  lat: number;
  lng: number;
  elevesTotal: number;
  enseignantsTotal: number;
  centreSanteNom: string;
  typeStructureSante: string;
  distanceKm: number;
  medecinReferent: string;
  telephoneUrgence: string;
  troussesDisponibles: number;
  ambulanceDisponible: boolean;
}

export const CarteEtablissementsSanteNiger: React.FC = () => {
  const { currentTheme } = useSahelianTheme();

  // Liste enrichie des établissements avec localisation GPS Niger et santé de proximité
  const etablissementsCarto: EtablissementCarteItem[] = useMemo(() => {
    return [
      {
        id: 'STR-ETAB-EP-CHATEAU1',
        nom: 'École Primaire Château 1',
        codeUEI: 'UEI-NIG-NIA-00412',
        type: 'PRIMAIRE',
        region: 'Niamey',
        commune: 'Arrondissement Communal 1',
        village: 'Niamey',
        lat: 13.5126,
        lng: 2.1126,
        elevesTotal: 184,
        enseignantsTotal: 6,
        centreSanteNom: 'CSI Communal Château 1',
        typeStructureSante: 'CSI Type 2',
        distanceKm: 1.2,
        medecinReferent: 'Dr. Mariama Harouna (Médecin Chef)',
        telephoneUrgence: '+227 90 22 11 00',
        troussesDisponibles: 4,
        ambulanceDisponible: true
      },
      {
        id: 'STR-ETAB-CEG-GAMKALLEY',
        nom: 'CEG Gamkalley',
        codeUEI: 'UEI-NIG-NIA-00588',
        type: 'COLLEGE',
        region: 'Niamey',
        commune: 'Arrondissement Communal 4',
        village: 'Gamkalley',
        lat: 13.4980,
        lng: 2.1340,
        elevesTotal: 520,
        enseignantsTotal: 18,
        centreSanteNom: 'Hôpital National de Niamey & CSI Gamkalley',
        typeStructureSante: 'Hôpital National / CSI',
        distanceKm: 0.8,
        medecinReferent: 'Dr. Abdoulaye Zakari (Pédiatre)',
        telephoneUrgence: '+227 96 11 22 33',
        troussesDisponibles: 6,
        ambulanceDisponible: true
      },
      {
        id: 'STR-ETAB-LYCEE-KASSEY',
        nom: 'Lycée d\'Excellence Kassey',
        codeUEI: 'UEI-NIG-NIA-00890',
        type: 'LYCEE',
        region: 'Niamey',
        commune: 'Arrondissement Communal 2',
        village: 'Plateau',
        lat: 13.5280,
        lng: 2.1040,
        elevesTotal: 410,
        enseignantsTotal: 22,
        centreSanteNom: 'Centre Médical des Fonctionnaires (CMF)',
        typeStructureSante: 'Centre Médical Spécialisé',
        distanceKm: 1.5,
        medecinReferent: 'Dr. Amina Oumarou',
        telephoneUrgence: '+227 92 44 55 66',
        troussesDisponibles: 8,
        ambulanceDisponible: true
      },
      {
        id: 'STR-ETAB-MARADI-DANBASKORE',
        nom: 'Lycée Dan Baskoré de Maradi',
        codeUEI: 'UEI-NIG-MAR-00210',
        type: 'LYCEE',
        region: 'Maradi',
        commune: 'Maradi 1',
        village: 'Bagalam',
        lat: 13.5000,
        lng: 7.1000,
        elevesTotal: 650,
        enseignantsTotal: 26,
        centreSanteNom: 'Centre Hospitalier Régional (CHR) de Maradi',
        typeStructureSante: 'CHR / Hôpital Régional',
        distanceKm: 1.8,
        medecinReferent: 'Dr. Salifou Garba',
        telephoneUrgence: '+227 94 33 22 11',
        troussesDisponibles: 5,
        ambulanceDisponible: true
      },
      {
        id: 'STR-ETAB-ZINDER-SABON',
        nom: 'Complexe Scolaire Sabon Gari Zinder',
        codeUEI: 'UEI-NIG-ZIN-00344',
        type: 'PRIMAIRE',
        region: 'Zinder',
        commune: 'Zinder 3',
        village: 'Sabon Gari',
        lat: 13.8050,
        lng: 8.9880,
        elevesTotal: 340,
        enseignantsTotal: 10,
        centreSanteNom: 'CSI Zinder Sabon Gari',
        typeStructureSante: 'CSI Type 1',
        distanceKm: 2.2,
        medecinReferent: 'Dr. Hadiza Maman',
        telephoneUrgence: '+227 97 55 44 22',
        troussesDisponibles: 3,
        ambulanceDisponible: false
      },
      {
        id: 'STR-ETAB-TAHOUA-PLATEAU',
        nom: 'École Fondamentale Tahoua Plateau',
        codeUEI: 'UEI-NIG-TAH-00120',
        type: 'PRIMAIRE',
        region: 'Tahoua',
        commune: 'Tahoua 1',
        village: 'Plateau',
        lat: 14.8900,
        lng: 5.2600,
        elevesTotal: 280,
        enseignantsTotal: 8,
        centreSanteNom: 'CSI Urbain de Tahoua',
        typeStructureSante: 'CSI Type 2',
        distanceKm: 1.6,
        medecinReferent: 'Major Moussa Kaboré',
        telephoneUrgence: '+227 91 88 77 66',
        troussesDisponibles: 4,
        ambulanceDisponible: true
      },
      {
        id: 'STR-ETAB-TILLABERI-FLEUVE',
        nom: 'CEG Tillabéri Fleuve',
        codeUEI: 'UEI-NIG-TIL-00088',
        type: 'COLLEGE',
        region: 'Tillabéri',
        commune: 'Tillabéri Commune',
        village: 'Tillabéri',
        lat: 14.2080,
        lng: 1.4550,
        elevesTotal: 390,
        enseignantsTotal: 14,
        centreSanteNom: 'Hôpital de District de Tillabéri',
        typeStructureSante: 'Hôpital de District',
        distanceKm: 2.5,
        medecinReferent: 'Dr. Ousmane Djibo',
        telephoneUrgence: '+227 93 44 33 22',
        troussesDisponibles: 4,
        ambulanceDisponible: true
      },
      {
        id: 'STR-ETAB-AGADEZ-AÏR',
        nom: 'Lycée Technique & FPT de l\'Aïr',
        codeUEI: 'UEI-NIG-AGA-00045',
        type: 'TECHNIQUE_FPT',
        region: 'Agadez',
        commune: 'Agadez 1',
        village: 'Dagmanet',
        lat: 16.9730,
        lng: 7.9900,
        elevesTotal: 310,
        enseignantsTotal: 16,
        centreSanteNom: 'CHR d\'Agadez & CSI Dagmanet',
        typeStructureSante: 'CHR / CSI',
        distanceKm: 2.1,
        medecinReferent: 'Dr. Ibrahim Kel Ansar',
        telephoneUrgence: '+227 99 22 11 44',
        troussesDisponibles: 6,
        ambulanceDisponible: true
      },
      {
        id: 'STR-ETAB-DIFFA-KOMADOUGOU',
        nom: 'Complexe Franco-Arabe de Diffa',
        codeUEI: 'UEI-NIG-DIF-00032',
        type: 'COMPLEXE_FRANCO_ARABE',
        region: 'Diffa',
        commune: 'Diffa Commune',
        village: 'Diffa Koura',
        lat: 13.3150,
        lng: 12.6100,
        elevesTotal: 295,
        enseignantsTotal: 12,
        centreSanteNom: 'CSI Diffa 1 & Base Croix-Rouge',
        typeStructureSante: 'CSI Type 1 / Urgences',
        distanceKm: 1.4,
        medecinReferent: 'Dr. Kadiatou Diallo',
        telephoneUrgence: '+227 98 77 66 55',
        troussesDisponibles: 5,
        ambulanceDisponible: true
      },
      {
        id: 'STR-ETAB-DOSSO-DALLOL',
        nom: 'École Normale d\'Instituteurs de Dosso',
        codeUEI: 'UEI-NIG-DOS-00105',
        type: 'TECHNIQUE_FPT',
        region: 'Dosso',
        commune: 'Dosso 1',
        village: 'Dallol',
        lat: 13.0440,
        lng: 3.1950,
        elevesTotal: 460,
        enseignantsTotal: 20,
        centreSanteNom: 'Hôpital Régional de Dosso',
        typeStructureSante: 'CHR Dosso',
        distanceKm: 1.3,
        medecinReferent: 'Dr. Boubacar Idé',
        telephoneUrgence: '+227 95 66 44 33',
        troussesDisponibles: 7,
        ambulanceDisponible: true
      }
    ];
  }, []);

  // Filtres
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');
  const [filterType, setFilterType] = useState<string>('TOUS');
  const [filterDistance, setFilterDistance] = useState<string>('TOUTES');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEtabId, setSelectedEtabId] = useState<string>('STR-ETAB-EP-CHATEAU1');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filtrage
  const filteredEtabs = useMemo(() => {
    return etablissementsCarto.filter(item => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || 
        item.nom.toLowerCase().includes(q) || 
        item.codeUEI.toLowerCase().includes(q) || 
        item.commune.toLowerCase().includes(q) ||
        item.centreSanteNom.toLowerCase().includes(q);
      const matchRegion = filterRegion === 'TOUTES' || item.region === filterRegion;
      const matchType = filterType === 'TOUS' || item.type === filterType;
      let matchDist = true;
      if (filterDistance === 'MOINS_2KM') matchDist = item.distanceKm <= 2.0;
      else if (filterDistance === '2_A_5KM') matchDist = item.distanceKm > 2.0 && item.distanceKm <= 5.0;
      else if (filterDistance === 'PLUS_5KM') matchDist = item.distanceKm > 5.0;

      return matchSearch && matchRegion && matchType && matchDist;
    });
  }, [etablissementsCarto, searchQuery, filterRegion, filterType, filterDistance]);

  const selectedEtab = etablissementsCarto.find(e => e.id === selectedEtabId) || etablissementsCarto[0];

  // Positions SVG relatives sur la carte schématique du Niger (Projection géographique simplifiée)
  const getCoordinatesPct = (lat: number, lng: number) => {
    // Niger: minLng ~0.5, maxLng ~15.5 | minLat ~11.5, maxLat ~23.5
    const x = ((lng - 0.5) / (15.5 - 0.5)) * 100;
    const y = 100 - ((lat - 11.5) / (23.5 - 11.5)) * 100;
    return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
  };

  const handleSimulateEmergencyCall = (etab: EtablissementCarteItem) => {
    setToastMessage(`Ligne d'urgence activée vers ${etab.centreSanteNom} (${etab.telephoneUrgence}). Protocole SAMU déclenché.`);
    setTimeout(() => setToastMessage(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-900/90 text-white border border-emerald-500/50 flex items-center justify-between shadow-xl animate-fade-in backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="text-sm font-medium">{toastMessage}</p>
          </div>
          <button onClick={() => setToastMessage(null)} className="p-1 rounded-lg hover:bg-emerald-800 transition-colors">
            ✕
          </button>
        </div>
      )}

      {/* Header Cartographique Républicain */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span 
                className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border"
                style={{ 
                  backgroundColor: currentTheme.colors.accentLight,
                  color: currentTheme.colors.accentPrimary,
                  borderColor: currentTheme.colors.accentPrimary + '40'
                }}
              >
                Système d'Information Géographique (SIG / MDM)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                <Heart className="w-3 h-3 text-rose-600" /> Proximité Sanitaire
              </span>
            </div>
            <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
              <Compass className="w-6 h-6 text-emerald-600" />
              Carte Scolaire & Services de Santé de Proximité du Niger
            </h2>
            <p className="text-xs text-stone-600 max-w-3xl">
              Cartographie géolocalisée officielle des établissements scolaires républicains, identification des Centres de Santé Intégrés (CSI), hôpitaux de district, distances kilométriques et dispositifs d'urgence médicale.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setToastMessage('Export officiel du cadastre scolaire et sanitaire généré en CSV.');
                setTimeout(() => setToastMessage(null), 4000);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              <Download className="w-4 h-4" /> Exporter Données GPS (CSV)
            </button>
          </div>
        </div>

        {/* Barre de Filtres */}
        <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Rechercher école, UEI, commune, CSI..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            />
          </div>

          <div>
            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border bg-white text-stone-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <option value="TOUTES">Toutes les Régions (8 Régions)</option>
              <option value="Niamey">Niamey (Capitale)</option>
              <option value="Maradi">Maradi</option>
              <option value="Zinder">Zinder</option>
              <option value="Tahoua">Tahoua</option>
              <option value="Tillabéri">Tillabéri</option>
              <option value="Dosso">Dosso</option>
              <option value="Diffa">Diffa</option>
              <option value="Agadez">Agadez</option>
            </select>
          </div>

          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border bg-white text-stone-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <option value="TOUS">Tous les Niveaux / Types</option>
              <option value="PRIMAIRE">Écoles Primaires</option>
              <option value="COLLEGE">Collèges (CEG)</option>
              <option value="LYCEE">Lycées d'Enseignement Général</option>
              <option value="TECHNIQUE_FPT">Enseignement Professionnel (FPT)</option>
              <option value="COMPLEXE_FRANCO_ARABE">Franco-Arabe</option>
            </select>
          </div>

          <div>
            <select
              value={filterDistance}
              onChange={(e) => setFilterDistance(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border bg-white text-stone-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <option value="TOUTES">Toutes Distances au CSI</option>
              <option value="MOINS_2KM">Moins de 2 km (Proximité immédiate)</option>
              <option value="2_A_5KM">De 2 à 5 km (Distance modérée)</option>
              <option value="PLUS_5KM">Plus de 5 km (Zone isolée)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cartes et Vue Spatiale Interactive */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conteneur Carte du Niger (SVG Stylisé & Rendu Géographique) */}
        <div 
          className="lg:col-span-2 p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <Navigation className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-sm text-stone-900">
                Représentation Spatiale Territoriale du Niger
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 font-semibold text-stone-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" /> CSI &lt; 2km
              </span>
              <span className="flex items-center gap-1 font-semibold text-stone-600">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> 2 à 5km
              </span>
            </div>
          </div>

          {/* Canvas SVG de la Carte du Niger */}
          <div className="relative w-full h-[380px] bg-gradient-to-b from-[#FBF6EE] via-[#F4EDE0] to-[#EBE2D2] rounded-xl overflow-hidden border border-stone-200 shadow-inner flex items-center justify-center p-4">
            {/* Grille cartographique de fond */}
            <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#C25E20_1px,transparent_1px)] [background-size:20px_20px]" />

            {/* Silhouette schématique du Niger (Contours Régionaux) */}
            <svg viewBox="0 0 800 500" className="w-full h-full opacity-60">
              {/* Grand territoire d'Agadez au Nord */}
              <polygon points="280,40 520,30 760,110 740,250 560,310 400,280 270,180" fill="#E6D7C3" stroke="#C25E20" strokeWidth="1.5" />
              {/* Tahoua */}
              <polygon points="210,180 340,190 380,310 270,350 200,280" fill="#EAD3CE" stroke="#A33F31" strokeWidth="1.5" />
              {/* Tillabéri & Niamey */}
              <polygon points="80,240 210,230 200,340 100,370 60,310" fill="#CCE8D7" stroke="#0D8738" strokeWidth="1.5" />
              {/* Dosso */}
              <polygon points="170,330 250,330 240,430 160,420" fill="#DCECDD" stroke="#0D8738" strokeWidth="1.5" />
              {/* Maradi */}
              <polygon points="340,320 440,320 430,440 330,430" fill="#E6DEC4" stroke="#8F711C" strokeWidth="1.5" />
              {/* Zinder */}
              <polygon points="440,310 570,310 560,450 430,440" fill="#F0E5D6" stroke="#C25E20" strokeWidth="1.5" />
              {/* Diffa à l'Est */}
              <polygon points="570,260 740,250 780,420 620,440 570,330" fill="#E4F0E8" stroke="#0D8738" strokeWidth="1.5" />

              {/* Labels régionaux */}
              <text x="500" y="160" fontSize="18" fontWeight="bold" fill="#8C3A0E" opacity="0.6">AGADEZ (AÏR & TÉNÉRÉ)</text>
              <text x="260" y="270" fontSize="13" fontWeight="bold" fill="#702419" opacity="0.7">TAHOUA</text>
              <text x="110" y="320" fontSize="13" fontWeight="bold" fill="#0A5C28" opacity="0.7">TILLABÉRI</text>
              <text x="110" y="360" fontSize="11" fontWeight="bold" fill="#0A5C28">NIAMEY</text>
              <text x="180" y="380" fontSize="12" fontWeight="bold" fill="#0A5C28" opacity="0.7">DOSSO</text>
              <text x="360" y="380" fontSize="12" fontWeight="bold" fill="#59470F" opacity="0.7">MARADI</text>
              <text x="480" y="380" fontSize="12" fontWeight="bold" fill="#8C3A0E" opacity="0.7">ZINDER</text>
              <text x="650" y="360" fontSize="13" fontWeight="bold" fill="#0A5C28" opacity="0.7">DIFFA</text>
            </svg>

            {/* Marqueurs Interactifs des Établissements */}
            {filteredEtabs.map((etab) => {
              const pos = getCoordinatesPct(etab.lat, etab.lng);
              const isSelected = etab.id === selectedEtabId;
              const isClose = etab.distanceKm <= 2.0;

              return (
                <div
                  key={etab.id}
                  onClick={() => setSelectedEtabId(etab.id)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 group z-20 ${
                    isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                  }`}
                >
                  {/* Anneau de pulsation pour l'établissement actif */}
                  {isSelected && (
                    <span className="absolute -inset-2 rounded-full animate-ping opacity-40 bg-emerald-500" />
                  )}

                  {/* Pin Marqueur */}
                  <div 
                    className={`p-1.5 rounded-full shadow-lg border-2 flex items-center justify-center transition-all ${
                      isSelected 
                        ? 'bg-emerald-600 text-white border-white ring-2 ring-emerald-600'
                        : isClose 
                        ? 'bg-emerald-700 text-white border-white'
                        : 'bg-amber-600 text-white border-white'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                  </div>

                  {/* Tooltip au survol */}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 hidden group-hover:flex flex-col items-center pointer-events-none whitespace-nowrap z-40">
                    <div className="bg-slate-900 text-white text-[10px] py-1 px-2 rounded-md shadow-xl border border-slate-700 font-medium">
                      <div className="font-bold">{etab.nom}</div>
                      <div className="text-emerald-300">CSI: {etab.centreSanteNom} ({etab.distanceKm} km)</div>
                    </div>
                    <div className="w-1.5 h-1.5 bg-slate-900 rotate-45 -mt-0.5" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-stone-500 pt-2">
            <span>Coordonnées GPS projetées sur le référentiel national WGS-84 / SIGEA.</span>
            <span className="font-bold text-stone-800">{filteredEtabs.length} établissement(s) géolocalisé(s)</span>
          </div>
        </div>

        {/* Panneau Détail & Fiche de Proximité Médicale */}
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="border-b border-stone-100 pb-3 flex items-start justify-between">
            <div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-bold">
                {selectedEtab.codeUEI}
              </span>
              <h3 className="font-bold text-base text-stone-900 mt-1">
                {selectedEtab.nom}
              </h3>
              <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                {selectedEtab.commune}, Région de {selectedEtab.region}
              </p>
            </div>
            <span 
              className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
              style={{
                backgroundColor: currentTheme.colors.accentLight,
                color: currentTheme.colors.accentPrimary,
                borderColor: currentTheme.colors.accentPrimary + '40'
              }}
            >
              {selectedEtab.type}
            </span>
          </div>

          {/* Coordonnées Géographiques */}
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1 text-xs">
            <span className="font-bold text-stone-700 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-emerald-600" />
              Positionnement Satellitaire GPS
            </span>
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px] text-stone-700">
              <div>Latitude: <strong>{selectedEtab.lat.toFixed(4)}° N</strong></div>
              <div>Longitude: <strong>{selectedEtab.lng.toFixed(4)}° E</strong></div>
            </div>
          </div>

          {/* Service de Santé de Proximité Référent */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-emerald-700" />
                Service de Santé de Proximité
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                selectedEtab.distanceKm <= 2.0 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-amber-100 text-amber-900'
              }`}>
                {selectedEtab.distanceKm} km
              </span>
            </div>

            <div className="space-y-1.5 text-stone-700">
              <div>
                Structure: <strong className="text-stone-900">{selectedEtab.centreSanteNom}</strong>
              </div>
              <div>
                Type: <strong>{selectedEtab.typeStructureSante}</strong>
              </div>
              <div>
                Médecin ou Major référent: <strong>{selectedEtab.medecinReferent}</strong>
              </div>
              <div>
                Ambulance d'évacuation: 
                <strong className={selectedEtab.ambulanceDisponible ? 'text-emerald-700 ml-1' : 'text-amber-700 ml-1'}>
                  {selectedEtab.ambulanceDisponible ? '✅ Disponible 24/7' : '⚠️ Appel District Requis'}
                </strong>
              </div>
              <div className="flex items-center gap-1 pt-1 font-mono text-emerald-800 font-bold">
                <PhoneCall className="w-3.5 h-3.5" />
                {selectedEtab.telephoneUrgence}
              </div>
            </div>

            <button
              onClick={() => handleSimulateEmergencyCall(selectedEtab)}
              className="w-full py-2 px-3 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Déclencher Alerte Sanitaire / Ambulance
            </button>
          </div>

          {/* Trousses médicales de l'école */}
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Trousses premiers secours sur place:</span>
            </div>
            <span className="font-bold text-stone-900 text-sm">{selectedEtab.troussesDisponibles} trousse(s)</span>
          </div>
        </div>
      </div>

      {/* Tableau Récapitulatif de la Couverture Médicale des Établissements */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <div>
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600" />
              Répertoire Intégral des Établissements & Structures Sanitaires Assignées
            </h3>
            <p className="text-[11px] text-stone-500">
              Suivi officiel de la distance kilométrique et des référents médicaux d'urgence
            </p>
          </div>
          <span className="text-xs text-stone-500 font-bold">
            Total affiché: {filteredEtabs.length} établissement(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-600 uppercase font-semibold text-[10px] border-b border-stone-200">
              <tr>
                <th className="py-2.5 px-3">Code UEI</th>
                <th className="py-2.5 px-3">Établissement Scolaire</th>
                <th className="py-2.5 px-3">Région & Commune</th>
                <th className="py-2.5 px-3">Effectifs (Élèves / Profs)</th>
                <th className="py-2.5 px-3">CSI / Hôpital Assigné</th>
                <th className="py-2.5 px-3">Distance (km)</th>
                <th className="py-2.5 px-3">Médecin Référent</th>
                <th className="py-2.5 px-3">Ligne d'Urgence</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredEtabs.map((etab) => {
                const isSelected = etab.id === selectedEtabId;
                return (
                  <tr 
                    key={etab.id} 
                    onClick={() => setSelectedEtabId(etab.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-emerald-50/80 font-semibold' : 'hover:bg-stone-50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-stone-800">
                      {etab.codeUEI}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-stone-900">
                      {etab.nom}
                    </td>
                    <td className="py-2.5 px-3 text-stone-600">
                      {etab.commune}, {etab.region}
                    </td>
                    <td className="py-2.5 px-3 text-stone-700">
                      {etab.elevesTotal} él. / {etab.enseignantsTotal} profs
                    </td>
                    <td className="py-2.5 px-3 font-medium text-emerald-900">
                      {etab.centreSanteNom}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        etab.distanceKm <= 2.0 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-amber-100 text-amber-900'
                      }`}>
                        {etab.distanceKm} km
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-stone-600">
                      {etab.medecinReferent}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-700">
                      {etab.telephoneUrgence}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEtabId(etab.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-2 py-1 rounded text-[10px] font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 transition-colors"
                      >
                        Localiser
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
  );
};
