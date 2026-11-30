// Module Gestion du Transport Scolaire - SIGEA Niger
// Planification des lignes de bus, gestion des cartes de transport élèves
// et suivi télématique en temps réel des véhicules pour la sécurité et la ponctualité

import React, { useState, useMemo, useEffect } from 'react';
import {
  Bus,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Users,
  Search,
  Filter,
  Navigation,
  Compass,
  Phone,
  Radio,
  Sparkles,
  Download,
  Printer,
  ChevronRight,
  PlusCircle,
  Eye,
  Check,
  X,
  CreditCard,
  Send
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { AuditLogger } from '../../services/auditLogger';

export interface LigneBusScolaire {
  id: string;
  codeLigne: string;
  nomLigne: string;
  etablissementsDesservis: string[];
  region: string;
  departement: string;
  arrets: Array<{ nom: string; heurePassageMatin: string; heurePassageSoir: string }>;
  immatriculationVehicule: string;
  modeleBus: string;
  capacitePlaces: number;
  elevesInscrits: number;
  chauffeurNom: string;
  chauffeurTelephone: string;
  statutVehicule: 'EN_ROUTE' | 'A_L_ARRET' | 'EN_RETARD' | 'GARAGE_MAINTENANCE';
  positionActuelle: { lat: number; lng: number; lieuProche: string };
  vitesseKmh: number;
  prochainArret: string;
  retardMinutes: number;
}

export interface CarteTransportEleve {
  id: string;
  numeroCarte: string;
  matriculeEleve: string;
  nomEleve: string;
  classe: string;
  etablissement: string;
  ligneAssociee: string;
  arretMontée: string;
  statutAbonnement: 'ACTIF' | 'EXPIRE' | 'SUSPENDU';
  tauxSubventionPct: number;
  qrPayload: string;
}

interface ModuleTransportScolaireProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleTransportScolaire: React.FC<ModuleTransportScolaireProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'SUIVI_TEMPS_REEL' | 'LIGNES_CIRCUITS' | 'CARTES_ELEVES' | 'ALERTES_SECURITE'>('SUIVI_TEMPS_REEL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [selectedLigneDetail, setSelectedLigneDetail] = useState<LigneBusScolaire | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals de saisie
  const [isNewLigneModalOpen, setIsNewLigneModalOpen] = useState(false);
  const [isNewCarteModalOpen, setIsNewCarteModalOpen] = useState(false);
  const [isNewAlerteModalOpen, setIsNewAlerteModalOpen] = useState(false);

  // Formulaire Nouvelle Ligne
  const [nlCode, setNlCode] = useState('BUS-TAH-CIRCU-4');
  const [nlNom, setNlNom] = useState('');
  const [nlRegion, setNlRegion] = useState('Tahoua');
  const [nlDept, setNlDept] = useState('Tahoua Commune');
  const [nlImmat, setNlImmat] = useState('RN-5518-TH');
  const [nlModele, setNlModele] = useState('Toyota Coaster 32 Places');
  const [nlCapacite, setNlCapacite] = useState(32);
  const [nlChauffeurNom, setNlChauffeurNom] = useState('');
  const [nlChauffeurTel, setNlChauffeurTel] = useState('+227 96 ');
  const [nlEtab, setNlEtab] = useState('');
  const [nlArretsText, setNlArretsText] = useState('Gare Routière, Carrefour Lycée, Terminus Établissement');

  // Formulaire Nouvelle Carte Élève
  const [ncMatricule, setNcMatricule] = useState('ELV-NIA-05102');
  const [ncNomEleve, setNcNomEleve] = useState('');
  const [ncClasse, setNcClasse] = useState('3ème A');
  const [ncEtab, setNcEtab] = useState('Lycée Kassaï');
  const [ncLigneCode, setNcLigneCode] = useState('BUS-NIA-CIRCU-1');
  const [ncArret, setNcArret] = useState('Nogaré Carrefour');
  const [ncSubvention, setNcSubvention] = useState(75);
  const [ncTelParent, setNcTelParent] = useState('+227 96 ');

  // Alertes sécurité & retards (stateful)
  const [alertesTransport, setAlertesTransport] = useState<Array<{
    id: string;
    ligneCode: string;
    region: string;
    severite: 'RETARD' | 'INCIDENT_MECANIQUE' | 'ARRIVEE_CONFIRMEE';
    retardMinutes: number;
    auteur: string;
    message: string;
    parentsNotifies: number;
    horodatage: string;
  }>>([
    {
      id: 'ALT-TR-01',
      ligneCode: 'BUS-MAR-CIRCU-2',
      region: 'Maradi',
      severite: 'RETARD',
      retardMinutes: 12,
      auteur: 'Maman Issoufou (Chauffeur)',
      message: 'Ralentissement temporaire lié à des travaux de réfection de la chaussée près du carrefour Dan Issa. SMS automatique diffusé aux parents.',
      parentsNotifies: 38,
      horodatage: 'Aujourd\'hui 07:14'
    },
    {
      id: 'ALT-TR-02',
      ligneCode: 'BUS-NIA-CIRCU-1',
      region: 'Niamey',
      severite: 'ARRIVEE_CONFIRMEE',
      retardMinutes: 0,
      auteur: 'Amadou Seydou (Chauffeur)',
      message: '52 élèves déposés en toute sécurité dans l\'enceinte du Lycée Kassaï à 07:23.',
      parentsNotifies: 52,
      horodatage: 'Aujourd\'hui 07:23'
    }
  ]);

  const [naLigneCode, setNaLigneCode] = useState('BUS-NIA-CIRCU-1');
  const [naSeverite, setNaSeverite] = useState<'RETARD' | 'INCIDENT_MECANIQUE' | 'ARRIVEE_CONFIRMEE'>('RETARD');
  const [naRetard, setNaRetard] = useState(10);
  const [naAuteur, setNaAuteur] = useState(`${currentUser.prenom} ${currentUser.nom}`);
  const [naMessage, setNaMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'transp_lignes') setActiveTab('LIGNES_CIRCUITS');
    else if (activeSubModule === 'transp_cartes') setActiveTab('CARTES_ELEVES');
    else if (activeSubModule === 'transp_alertes') setActiveTab('ALERTES_SECURITE');
    else if (activeSubModule === 'transp_suivi') setActiveTab('SUIVI_TEMPS_REEL');
  }, [activeSubModule]);

  // Lignes de bus
  const [lignes, setLignes] = useState<LigneBusScolaire[]>([
    {
      id: 'LIG-01',
      codeLigne: 'BUS-NIA-CIRCU-1',
      nomLigne: 'Circuit Scolaire Rive Droite Harobanda ➔ Lycée Kassaï',
      etablissementsDesservis: ['Lycée Kassaï', 'Collège Mariama', 'CEG Harobanda'],
      region: 'Niamey',
      departement: 'Niamey 5',
      arrets: [
        { nom: 'Nogaré Carrefour', heurePassageMatin: '06:40', heurePassageSoir: '16:45' },
        { nom: 'Université Abdou Moumouni', heurePassageMatin: '06:55', heurePassageSoir: '16:30' },
        { nom: 'Pont Kennedy', heurePassageMatin: '07:10', heurePassageSoir: '16:15' },
        { nom: 'Lycée Kassaï (Terminus)', heurePassageMatin: '07:25', heurePassageSoir: '16:00' }
      ],
      immatriculationVehicule: 'RN-8492-NE',
      modeleBus: 'Tata Marcopolo 55 Places',
      capacitePlaces: 55,
      elevesInscrits: 52,
      chauffeurNom: 'Amadou Seydou',
      chauffeurTelephone: '+227 96 11 22 33',
      statutVehicule: 'EN_ROUTE',
      positionActuelle: { lat: 13.5085, lng: 2.1023, lieuProche: 'Pont Kennedy (En circulation fluide)' },
      vitesseKmh: 42,
      prochainArret: 'Lycée Kassaï',
      retardMinutes: 0
    },
    {
      id: 'LIG-02',
      codeLigne: 'BUS-MAR-CIRCU-2',
      nomLigne: 'Navette Rurale Madarounfa ➔ Lycées de Maradi',
      etablissementsDesservis: ['Lycée Dan Baskoré', 'CES Maradi 1'],
      region: 'Maradi',
      departement: 'Madarounfa',
      arrets: [
        { nom: 'Madarounfa Gare', heurePassageMatin: '06:20', heurePassageSoir: '17:00' },
        { nom: 'Carrefour Dan Issa', heurePassageMatin: '06:45', heurePassageSoir: '16:35' },
        { nom: 'Rond-Point Dan Kassari', heurePassageMatin: '07:10', heurePassageSoir: '16:10' },
        { nom: 'Lycée Dan Baskoré', heurePassageMatin: '07:25', heurePassageSoir: '15:55' }
      ],
      immatriculationVehicule: 'RN-3104-MR',
      modeleBus: 'Isuzu Journey 40 Places',
      capacitePlaces: 40,
      elevesInscrits: 38,
      chauffeurNom: 'Maman Issoufou',
      chauffeurTelephone: '+227 94 55 66 77',
      statutVehicule: 'EN_RETARD',
      positionActuelle: { lat: 13.4890, lng: 7.0980, lieuProche: 'Carrefour Dan Issa (Ralentissement travaux)' },
      vitesseKmh: 28,
      prochainArret: 'Rond-Point Dan Kassari',
      retardMinutes: 12
    },
    {
      id: 'LIG-03',
      codeLigne: 'BUS-ZIN-CIRCU-3',
      nomLigne: 'Circuit Péri-Urbain Mirriah ➔ Zinder Birni',
      etablissementsDesservis: ['Lycée Amadou Kouran Daga', 'Collège Birni'],
      region: 'Zinder',
      departement: 'Mirriah',
      arrets: [
        { nom: 'Mirriah Poste', heurePassageMatin: '06:30', heurePassageSoir: '16:50' },
        { nom: 'Gafati Marché', heurePassageMatin: '06:50', heurePassageSoir: '16:30' },
        { nom: 'Zengou Porte', heurePassageMatin: '07:15', heurePassageSoir: '16:05' },
        { nom: 'Lycée Kouran Daga', heurePassageMatin: '07:30', heurePassageSoir: '15:50' }
      ],
      immatriculationVehicule: 'RN-7721-ZN',
      modeleBus: 'Toyota Coaster 32 Places',
      capacitePlaces: 32,
      elevesInscrits: 30,
      chauffeurNom: 'Ousmane Abdou',
      chauffeurTelephone: '+227 90 88 99 00',
      statutVehicule: 'A_L_ARRET',
      positionActuelle: { lat: 13.8012, lng: 8.9880, lieuProche: 'Zengou Porte (Descente d\'élèves)' },
      vitesseKmh: 0,
      prochainArret: 'Lycée Kouran Daga',
      retardMinutes: 2
    }
  ]);

  // Cartes de transport élèves
  const [cartes, setCartes] = useState<CarteTransportEleve[]>([
    {
      id: 'CRT-01',
      numeroCarte: 'CARD-BUS-2026-0842',
      matriculeEleve: 'ELV-NIA-04921',
      nomEleve: 'Moussa Balkissa',
      classe: '2nde C',
      etablissement: 'Lycée Kassaï',
      ligneAssociee: 'BUS-NIA-CIRCU-1',
      arretMontée: 'Nogaré Carrefour',
      statutAbonnement: 'ACTIF',
      tauxSubventionPct: 75,
      qrPayload: 'SIGEA-TRANSPORT:CARD=0842:ELEVE=ELV-NIA-04921:EXP=2026-06-30'
    },
    {
      id: 'CRT-02',
      numeroCarte: 'CARD-BUS-2026-1190',
      matriculeEleve: 'ELV-MAR-01284',
      nomEleve: 'Ibrahim Rachida',
      classe: '4ème B',
      etablissement: 'Lycée Dan Baskoré',
      ligneAssociee: 'BUS-MAR-CIRCU-2',
      arretMontée: 'Madarounfa Gare',
      statutAbonnement: 'ACTIF',
      tauxSubventionPct: 100, // Gratuité COGES / Filles
      qrPayload: 'SIGEA-TRANSPORT:CARD=1190:ELEVE=ELV-MAR-01284:EXP=2026-06-30'
    }
  ]);

  // Simulation télématique : mise à jour légère de la vitesse
  useEffect(() => {
    const timer = setInterval(() => {
      setLignes(prev => prev.map(l => {
        if (l.statutVehicule === 'EN_ROUTE') {
          const delta = (Math.random() - 0.5) * 6;
          const nvVitesse = Math.max(20, Math.min(60, Math.round(l.vitesseKmh + delta)));
          return { ...l, vitesseKmh: nvVitesse };
        }
        return l;
      }));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleCreateLigne = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlNom.trim() || !nlChauffeurNom.trim()) {
      showToast('Veuillez renseigner l’intitulé du circuit et le nom du chauffeur.');
      return;
    }
    const arretsParsed = nlArretsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map((nom, idx) => ({
        nom,
        heurePassageMatin: `06:${(25 + idx * 15).toString().padStart(2, '0')}`,
        heurePassageSoir: `16:${(45 - idx * 10).toString().padStart(2, '0')}`
      }));

    const created: LigneBusScolaire = {
      id: `LIG-${Date.now().toString().slice(-4)}`,
      codeLigne: nlCode.trim() || `BUS-${nlRegion.slice(0, 3).toUpperCase()}-${lignes.length + 1}`,
      nomLigne: nlNom.trim(),
      etablissementsDesservis: nlEtab.split(',').map(s => s.trim()).filter(Boolean),
      region: nlRegion,
      departement: nlDept.trim(),
      arrets: arretsParsed.length > 0 ? arretsParsed : [{ nom: 'Départ Central', heurePassageMatin: '06:30', heurePassageSoir: '16:30' }],
      immatriculationVehicule: nlImmat.trim(),
      modeleBus: nlModele.trim(),
      capacitePlaces: Math.max(15, Number(nlCapacite) || 32),
      elevesInscrits: 0,
      chauffeurNom: nlChauffeurNom.trim(),
      chauffeurTelephone: nlChauffeurTel.trim(),
      statutVehicule: 'EN_ROUTE',
      positionActuelle: { lat: 13.52, lng: 2.11, lieuProche: `${nlDept} (Départ circuit)` },
      vitesseKmh: 38,
      prochainArret: arretsParsed[0]?.nom || 'Terminus',
      retardMinutes: 0
    };

    setLignes(prev => [created, ...prev]);
    setIsNewLigneModalOpen(false);
    setNlNom('');
    setNlChauffeurNom('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'CREATION_LIGNE_TRANSPORT_SCOLAIRE',
      entite: 'TRANSPORT_SCOLAIRE',
      entiteId: created.codeLigne,
      donneesApres: JSON.stringify({ nomLigne: created.nomLigne, chauffeur: created.chauffeurNom, region: created.region })
    });
    showToast(`Circuit ${created.codeLigne} créé avec chauffeur ${created.chauffeurNom}.`);
  };

  const handleCreateCarte = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ncNomEleve.trim() || !ncMatricule.trim()) {
      showToast('Veuillez saisir le nom et le matricule de l’élève.');
      return;
    }
    const seq = Math.floor(1000 + Math.random() * 8999);
    const created: CarteTransportEleve = {
      id: `CRT-${Date.now().toString().slice(-4)}`,
      numeroCarte: `CARD-BUS-2026-${seq}`,
      matriculeEleve: ncMatricule.trim(),
      nomEleve: ncNomEleve.trim(),
      classe: ncClasse.trim(),
      etablissement: ncEtab.trim(),
      ligneAssociee: ncLigneCode,
      arretMontée: ncArret.trim(),
      statutAbonnement: 'ACTIF',
      tauxSubventionPct: Number(ncSubvention),
      qrPayload: `SIGEA-TRANSPORT:CARD=${seq}:ELEVE=${ncMatricule.trim()}:PARENT=${ncTelParent.trim()}`
    };
    setCartes(prev => [created, ...prev]);
    setIsNewCarteModalOpen(false);
    setNcNomEleve('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'EMISSION_CARTE_TRANSPORT_QR',
      entite: 'CARTE_TRANSPORT',
      entiteId: created.numeroCarte,
      donneesApres: JSON.stringify({ eleve: created.nomEleve, ligne: created.ligneAssociee, subvention: created.tauxSubventionPct })
    });
    showToast(`Carte QR ${created.numeroCarte} émise pour ${created.nomEleve}.`);
  };

  const handleCreateAlerte = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!naMessage.trim()) {
      showToast('Veuillez décrire l’événement ou le motif du retard.');
      return;
    }
    const targetLigne = lignes.find(l => l.codeLigne === naLigneCode) || lignes[0];
    const parentsCount = targetLigne ? targetLigne.elevesInscrits : 30;
    const created = {
      id: `ALT-TR-${Date.now().toString().slice(-4)}`,
      ligneCode: naLigneCode,
      region: targetLigne?.region || 'Niamey',
      severite: naSeverite,
      retardMinutes: naSeverite === 'ARRIVEE_CONFIRMEE' ? 0 : Number(naRetard),
      auteur: naAuteur.trim() || `${currentUser.prenom} ${currentUser.nom}`,
      message: naMessage.trim(),
      parentsNotifies: parentsCount,
      horodatage: `Aujourd'hui ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
    };

    setAlertesTransport(prev => [created, ...prev]);
    setLignes(prev => prev.map(l =>
      l.codeLigne === naLigneCode
        ? {
            ...l,
            statutVehicule: naSeverite === 'ARRIVEE_CONFIRMEE' ? 'A_L_ARRET' : 'EN_RETARD',
            retardMinutes: created.retardMinutes
          }
        : l
    ));
    setIsNewAlerteModalOpen(false);
    setNaMessage('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'SIGNALEMENT_INCIDENT_TRANSPORT',
      entite: 'ALERTE_TRANSPORT',
      entiteId: created.id,
      donneesApres: JSON.stringify(created)
    });
    showToast(`Alerte enregistrée et SMS diffusé aux ${parentsCount} familles de la ligne ${naLigneCode}.`);
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="LOGISTIQUE"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Gestion du Transport Scolaire & Télématique Temps Réel"
      />

      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 font-mono">
                DIRECTION DE LA LOGISTIQUE & DIES
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                SÉCURITÉ & PONCTUALITÉ ÉLÈVES
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Bus className="w-7 h-7 text-amber-600" />
              Transport Scolaire & Télématique des Bus
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Planification des circuits scolaires, suivi en temps réel par GPS des navettes d'élèves, gestion des cartes de transport subventionnées et notifications de sécurité pour les familles.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsNewLigneModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Nouvelle Ligne & Chauffeur</span>
            </button>
            <button
              onClick={() => showToast('Position GPS rafraîchie pour la flotte des 8 régions.')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90 whitespace-nowrap"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <Navigation className="w-4 h-4" />
              <span>Actualiser le Suivi GPS</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-medium text-amber-800 block">Lignes Actives</span>
            <div className="text-xl font-black text-amber-900 mt-0.5">{lignes.length} Circuits</div>
            <span className="text-[10px] text-amber-700">Desservant 12 établissements</span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-medium text-blue-800 block">Élèves Transportés</span>
            <div className="text-xl font-black text-blue-900 mt-0.5">
              {lignes.reduce((acc, l) => acc + l.elevesInscrits, 0)} Élèves/Jour
            </div>
            <span className="text-[10px] text-blue-700">Taux remplissage 92%</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-medium text-emerald-800 block">Ponctualité Globale</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">94.2%</div>
            <span className="text-[10px] text-emerald-700">Moins de 5 min d'écart</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-medium text-purple-800 block">Cartes Subventionnées</span>
            <div className="text-xl font-black text-purple-900 mt-0.5">{cartes.length} Délivrées</div>
            <span className="text-[10px] text-purple-700">Prise en charge État/COGES</span>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">✕</button>
        </div>
      )}

      {/* Barre d'onglets */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('SUIVI_TEMPS_REEL')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'SUIVI_TEMPS_REEL'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Navigation className="w-4 h-4" />
          <span>1. Suivi GPS Temps Réel Flotte ({lignes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('LIGNES_CIRCUITS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'LIGNES_CIRCUITS'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Compass className="w-4 h-4 text-blue-700" />
          <span>2. Circuits & Arrêts Planifiés</span>
        </button>

        <button
          onClick={() => setActiveTab('CARTES_ELEVES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CARTES_ELEVES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4 text-emerald-700" />
          <span>3. Cartes de Transport Élèves ({cartes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ALERTES_SECURITE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ALERTES_SECURITE'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-rose-700" />
          <span>4. Alertes Retard & Sécurité</span>
        </button>
      </div>

      {/* --- ONGLET 1: SUIVI GPS TEMPS RÉEL --- */}
      {activeTab === 'SUIVI_TEMPS_REEL' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {lignes.map((ligne) => (
              <div
                key={ligne.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-amber-400 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-500">{ligne.codeLigne}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                      ligne.statutVehicule === 'EN_ROUTE' ? 'bg-emerald-100 text-emerald-800' :
                      ligne.statutVehicule === 'EN_RETARD' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                      {ligne.statutVehicule.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 leading-tight">
                    {ligne.nomLigne}
                  </h3>

                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Position :</span>
                      <strong className="text-slate-800">{ligne.positionActuelle.lieuProche}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Vitesse instantanée :</span>
                      <strong className="text-emerald-700 font-mono">{ligne.vitesseKmh} km/h</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Prochain arrêt :</span>
                      <span className="text-blue-800 font-bold">{ligne.prochainArret}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div>Bus : <strong className="text-slate-800">{ligne.modeleBus}</strong> ({ligne.immatriculationVehicule})</div>
                    <div>Chauffeur : {ligne.chauffeurNom} ({ligne.chauffeurTelephone})</div>
                    <div>Remplissage : <span className="font-bold">{ligne.elevesInscrits}/{ligne.capacitePlaces} places</span></div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    onClick={() => {
                      setSelectedLigneDetail(ligne);
                      showToast(`Détail télématique du bus ${ligne.immatriculationVehicule} affiché.`);
                    }}
                    className="text-amber-800 font-bold hover:text-amber-900 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Fiche Circuit & Arrêts</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={`tel:${ligne.chauffeurTelephone}`}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                    title="Appeler chauffeur"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2: CIRCUITS & ARRÊTS PLANIFIÉS --- */}
      {activeTab === 'LIGNES_CIRCUITS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Compass className="w-4 h-4 text-blue-700" />
            Planification des Lignes et Horaires Aller/Retour
          </h3>

          <div className="space-y-4">
            {lignes.map((l) => (
              <div key={l.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-blue-800">{l.codeLigne}</span>
                    <h4 className="font-bold text-sm text-slate-900">{l.nomLigne}</h4>
                  </div>
                  <span className="text-xs text-slate-600">Région : <strong>{l.region} ({l.departement})</strong></span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <span className="font-bold text-slate-700 block">Séquence des arrêts desservis :</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                    {l.arrets.map((a, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-0.5">
                        <span className="font-bold text-slate-900 block truncate">{idx + 1}. {a.nom}</span>
                        <div className="text-[11px] text-slate-500 flex justify-between">
                          <span>Matin : <strong>{a.heurePassageMatin}</strong></span>
                          <span>Soir : <strong>{a.heurePassageSoir}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 3: CARTES DE TRANSPORT ÉLÈVES --- */}
      {activeTab === 'CARTES_ELEVES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-700" />
                Cartes de Transport Scolaire & Titres Sécurisés QR Code
              </h3>
              <p className="text-xs text-slate-500">Scan sans contact lors de la montée dans les navettes</p>
            </div>
            <button
              onClick={() => setIsNewCarteModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Émettre Nouvelles Cartes</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cartes.map((c) => (
              <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-amber-50/40 flex items-center justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-amber-900">{c.numeroCarte}</span>
                    <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {c.statutAbonnement}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{c.nomEleve}</h4>
                  <p className="text-[11px] text-slate-600">{c.classe} · {c.etablissement} ({c.ligneAssociee})</p>
                  <div className="text-[10px] text-slate-500">Arrêt : {c.arretMontée} · Prise en charge : <strong>{c.tauxSubventionPct}%</strong></div>
                </div>

                <div className="p-2 bg-white rounded-xl border border-slate-200 shrink-0 text-center">
                  <QrCode className="w-12 h-12 text-slate-800 mx-auto" />
                  <span className="text-[9px] font-mono text-slate-500 block mt-1">Scan Navette</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 4: ALERTES RETARD & SÉCURITÉ --- */}
      {activeTab === 'ALERTES_SECURITE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-rose-700" />
              Centre de Supervision & Notifications Automatiques aux Parents ({alertesTransport.length})
            </h3>
            <button
              onClick={() => setIsNewAlerteModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Signaler Retard / Incident</span>
            </button>
          </div>

          <div className="space-y-3">
            {alertesTransport.map(alt => (
              <div
                key={alt.id}
                className={`p-4 rounded-xl border text-xs space-y-1 ${
                  alt.severite === 'ARRIVEE_CONFIRMEE'
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className={`font-bold flex items-center gap-1.5 ${
                    alt.severite === 'ARRIVEE_CONFIRMEE' ? 'text-emerald-900' : 'text-rose-900'
                  }`}>
                    {alt.severite === 'ARRIVEE_CONFIRMEE'
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      : <AlertTriangle className="w-4 h-4 text-rose-600" />}
                    {alt.severite.replace(/_/g, ' ')} — {alt.ligneCode} ({alt.region})
                  </span>
                  <span className="text-[10px] font-mono font-bold text-slate-700 tabular-nums">
                    {alt.retardMinutes > 0 ? `+${alt.retardMinutes} min de retard` : 'À l\'heure'} · {alt.horodatage}
                  </span>
                </div>
                <p className={alt.severite === 'ARRIVEE_CONFIRMEE' ? 'text-emerald-800' : 'text-rose-800'}>
                  {alt.message}
                </p>
                <div className="text-[10px] text-slate-600 flex items-center justify-between pt-1">
                  <span>Signalé par : <strong>{alt.auteur}</strong></span>
                  <span>{alt.parentsNotifies} parents notifiés par SMS</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL DÉTAIL CIRCUIT */}
      {selectedLigneDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono font-bold text-amber-700">{selectedLigneDetail.codeLigne}</span>
                <h3 className="text-base font-black text-slate-900">{selectedLigneDetail.nomLigne}</h3>
              </div>
              <button onClick={() => setSelectedLigneDetail(null)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div><span className="text-slate-500">Chauffeur :</span> <strong className="block text-slate-900">{selectedLigneDetail.chauffeurNom}</strong></div>
              <div><span className="text-slate-500">Téléphone :</span> <strong className="block font-mono text-slate-900">{selectedLigneDetail.chauffeurTelephone}</strong></div>
              <div><span className="text-slate-500">Véhicule :</span> <strong className="block text-slate-900">{selectedLigneDetail.modeleBus} ({selectedLigneDetail.immatriculationVehicule})</strong></div>
              <div><span className="text-slate-500">Occupation :</span> <strong className="block text-slate-900 tabular-nums">{selectedLigneDetail.elevesInscrits}/{selectedLigneDetail.capacitePlaces} places</strong></div>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-slate-700">Arrêts du Circuit :</div>
              {selectedLigneDetail.arrets.map((a, i) => (
                <div key={i} className="flex justify-between p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="font-semibold">{i + 1}. {a.nom}</span>
                  <span className="font-mono text-slate-600">Matin {a.heurePassageMatin} · Soir {a.heurePassageSoir}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end"><button onClick={() => setSelectedLigneDetail(null)} className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">Fermer</button></div>
          </div>
        </div>
      )}

      {/* MODAL NOUVELLE LIGNE & CHAUFFEUR */}
      {isNewLigneModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Créer un Circuit & Affecter un Chauffeur</h3>
              <button onClick={() => setIsNewLigneModalOpen(false)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreateLigne} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Code Ligne *</label>
                  <input type="text" required value={nlCode} onChange={(e) => setNlCode(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Région</label>
                  <select value={nlRegion} onChange={(e) => setNlRegion(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    {['Niamey', 'Maradi', 'Zinder', 'Tahoua', 'Tillabéri', 'Dosso', 'Agadez', 'Diffa'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Intitulé du Circuit *</label>
                  <input type="text" required value={nlNom} onChange={(e) => setNlNom(e.target.value)} placeholder="Ex: Navette Konni ➔ Lycée Agali Tahoua" className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nom Chauffeur Référent *</label>
                  <input type="text" required value={nlChauffeurNom} onChange={(e) => setNlChauffeurNom(e.target.value)} placeholder="Ex: Garba Souleymane" className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Téléphone Chauffeur</label>
                  <input type="text" value={nlChauffeurTel} onChange={(e) => setNlChauffeurTel(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Immatriculation</label>
                  <input type="text" value={nlImmat} onChange={(e) => setNlImmat(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Capacité (places)</label>
                  <input type="number" min={15} max={80} value={nlCapacite} onChange={(e) => setNlCapacite(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Arrêts desservis (séparés par virgule)</label>
                  <input type="text" value={nlArretsText} onChange={(e) => setNlArretsText(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewLigneModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">Enregistrer Circuit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ÉMISSION CARTE TRANSPORT ÉLÈVE */}
      {isNewCarteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Émettre une Carte de Transport Scolaire QR</h3>
              <button onClick={() => setIsNewCarteModalOpen(false)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreateCarte} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nom & Prénom Élève *</label>
                  <input type="text" required value={ncNomEleve} onChange={(e) => setNcNomEleve(e.target.value)} placeholder="Ex: Aïssatou Boubacar" className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Matricule Élève *</label>
                  <input type="text" required value={ncMatricule} onChange={(e) => setNcMatricule(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Classe</label>
                  <input type="text" value={ncClasse} onChange={(e) => setNcClasse(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Établissement</label>
                  <input type="text" value={ncEtab} onChange={(e) => setNcEtab(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ligne Affectée</label>
                  <select value={ncLigneCode} onChange={(e) => setNcLigneCode(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    {lignes.map(l => <option key={l.id} value={l.codeLigne}>{l.codeLigne}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Arrêt de Montée</label>
                  <input type="text" value={ncArret} onChange={(e) => setNcArret(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subvention État/COGES (%)</label>
                  <input type="number" min={0} max={100} value={ncSubvention} onChange={(e) => setNcSubvention(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Téléphone Parent (Alertes SMS)</label>
                  <input type="text" value={ncTelParent} onChange={(e) => setNcTelParent(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewCarteModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer">Générer Carte QR</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SIGNALER RETARD / INCIDENT */}
      {isNewAlerteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Signaler Incident / Retard & Diffuser SMS</h3>
              <button onClick={() => setIsNewAlerteModalOpen(false)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreateAlerte} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ligne Concernée</label>
                  <select value={naLigneCode} onChange={(e) => setNaLigneCode(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    {lignes.map(l => <option key={l.id} value={l.codeLigne}>{l.codeLigne} ({l.region})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nature Événement</label>
                  <select value={naSeverite} onChange={(e) => setNaSeverite(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    <option value="RETARD">Retard Signalé</option>
                    <option value="INCIDENT_MECANIQUE">Panne / Assistance Mécanique</option>
                    <option value="ARRIVEE_CONFIRMEE">Arrivée Confirmée à l'École</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Retard Estimé (min)</label>
                  <input type="number" min={0} max={180} value={naRetard} onChange={(e) => setNaRetard(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Acteur Déclarant</label>
                  <input type="text" value={naAuteur} onChange={(e) => setNaAuteur(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Détails / Cause & Action Correctrice *</label>
                  <textarea rows={3} required value={naMessage} onChange={(e) => setNaMessage(e.target.value)} placeholder="Ex: Déviation route suite crue pluviale, navette de secours dépêchée." className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewAlerteModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">Enregistrer & Notifier Parents</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
