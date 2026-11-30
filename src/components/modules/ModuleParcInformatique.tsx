// Module Gestion du Parc Informatique & Ticketing Technique - SIGEA Niger
// Suivi de l'état de fonctionnement des salles informatiques, tablettes solaires et serveurs Kolibri
// Système de ticketing pour les demandes de réparation matérielle envoyées aux centres techniques régionaux (CTR/DSI)

import React, { useState, useMemo } from 'react';
import {
  Laptop,
  Cpu,
  Tablet,
  Server,
  Wrench,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  PlusCircle,
  Building2,
  Users,
  Send,
  Download,
  Printer,
  ChevronRight,
  ShieldCheck,
  Zap,
  Wifi,
  Sparkles,
  Check,
  X,
  Radio,
  FileText
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

export type TypeEquipement = 'SERVEUR_KOLIBRI' | 'TABLETTE_SOLAIRE' | 'PC_FIXE_SALLE' | 'ONDULEUR_SOLAIRE' | 'KIT_VSAT_SATELLITE';
export type StatutEquipement = 'FONCTIONNEL' | 'PANNE_MINEURE' | 'HORS_SERVICE' | 'EN_REPARATION_CTR';
export type PrioriteTicket = 'CRITIQUE' | 'HAUTE' | 'NORMALE' | 'BASSE';
export type StatutTicket = 'OUVERT' | 'EN_DIAGNOSTIC' | 'EN_REPARATION' | 'RESOLU_CLOTURE';

export interface EquipementParc {
  id: string;
  codeInventaire: string;
  type: TypeEquipement;
  marqueModele: string;
  etablissement: string;
  region: string;
  salleNom: string;
  statut: StatutEquipement;
  dateMiseEnService: string;
  numeroSerie: string;
  garantieActive: boolean;
  centreTechniqueRegional: string;
}

export interface TicketMaintenance {
  id: string;
  codeTicket: string;
  equipementCode: string;
  typePanne: string;
  descriptionDetaillee: string;
  priorite: PrioriteTicket;
  statut: StatutTicket;
  demandeurNom: string;
  etablissement: string;
  region: string;
  dateOuverture: string;
  centreTechniqueAssigne: string;
  technicienResponsable?: string;
  dateResolutionPrevue?: string;
  solutionAppliquee?: string;
}

interface ModuleParcInformatiqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleParcInformatique: React.FC<ModuleParcInformatiqueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'PARC_EQUIPEMENTS' | 'TICKETING_CTR' | 'SALLES_KOLIBRI' | 'TABLETTES_SOLAIRES'>('PARC_EQUIPEMENTS');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('TOUS');
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'parc_tickets') setActiveTab('TICKETING_CTR');
    else if (activeSubModule === 'parc_salles') setActiveTab('SALLES_KOLIBRI');
    else if (activeSubModule === 'parc_tablettes') setActiveTab('TABLETTES_SOLAIRES');
    else if (activeSubModule === 'parc_equipements') setActiveTab('PARC_EQUIPEMENTS');
  }, [activeSubModule]);

  // Équipements du parc
  const [equipements, setEquipements] = useState<EquipementParc[]>([
    {
      id: 'EQP-01',
      codeInventaire: 'KOLIBRI-SRV-2026-004',
      type: 'SERVEUR_KOLIBRI',
      marqueModele: 'Serveur Local Kolibri V2 Ubuntu Offline',
      etablissement: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      salleNom: 'Laboratoire Multimédia Solaire',
      statut: 'FONCTIONNEL',
      dateMiseEnService: '12/09/2024',
      numeroSerie: 'SN-KLB-8832-MR',
      garantieActive: true,
      centreTechniqueRegional: 'CTR Maradi (DSI)'
    },
    {
      id: 'EQP-02',
      codeInventaire: 'TAB-SOL-2026-1182',
      type: 'TABLETTE_SOLAIRE',
      marqueModele: 'Tablette Éducative Bilingue SahelTab 10"',
      etablissement: 'École Primaire Sakoïra',
      region: 'Tillabéri',
      salleNom: 'Chariot Mobile de Classe',
      statut: 'PANNE_MINEURE',
      dateMiseEnService: '15/10/2025',
      numeroSerie: 'SN-TAB-9921-TL',
      garantieActive: true,
      centreTechniqueRegional: 'CTR Tillabéri (DSI)'
    },
    {
      id: 'EQP-03',
      codeInventaire: 'OND-SOL-2026-039',
      type: 'ONDULEUR_SOLAIRE',
      marqueModele: 'Onduleur Hybride Victron 3 kVA',
      etablissement: 'CEG Agadez 2',
      region: 'Agadez',
      salleNom: 'Salle Informatique Kolibri',
      statut: 'HORS_SERVICE',
      dateMiseEnService: '04/01/2024',
      numeroSerie: 'SN-VIC-4412-AG',
      garantieActive: false,
      centreTechniqueRegional: 'CTR Agadez (DSI)'
    }
  ]);

  // Tickets de maintenance
  const [tickets, setTickets] = useState<TicketMaintenance[]>([
    {
      id: 'TCK-01',
      codeTicket: 'TCK-CTR-2026-042',
      equipementCode: 'OND-SOL-2026-039',
      typePanne: 'Défaut de charge batterie solaire',
      descriptionDetaillee: 'Les batteries ne tiennent plus la charge après 14h. La salle informatique s’éteint pendant les cours de sciences.',
      priorite: 'HAUTE',
      statut: 'EN_REPARATION',
      demandeurNom: 'Directeur CEG Agadez 2',
      etablissement: 'CEG Agadez 2',
      region: 'Agadez',
      dateOuverture: '28/01/2026',
      centreTechniqueAssigne: 'CTR Agadez (DSI)',
      technicienResponsable: 'Ing. Moustapha Rhissa',
      dateResolutionPrevue: '12/02/2026',
      solutionAppliquee: 'Remplacement de 2 régulateurs MPPT et rééquilibrage du banc lithium.'
    },
    {
      id: 'TCK-02',
      codeTicket: 'TCK-CTR-2026-043',
      equipementCode: 'TAB-SOL-2026-1182',
      typePanne: 'Écran tactile fissuré lors d’un exercice',
      descriptionDetaillee: 'Dalle tactile non réactive sur le côté gauche. Tablette immobilisée au magasin.',
      priorite: 'NORMALE',
      statut: 'OUVERT',
      demandeurNom: 'M. Oumarou Abdoulaye',
      etablissement: 'École Primaire Sakoïra',
      region: 'Tillabéri',
      dateOuverture: '02/02/2026',
      centreTechniqueAssigne: 'CTR Tillabéri (DSI)'
    }
  ]);

  // Formulaire nouveau ticket
  const [nouveauTicket, setNouveauTicket] = useState({
    equipementCode: 'KOLIBRI-SRV-2026-004',
    typePanne: '',
    description: '',
    priorite: 'HAUTE' as PrioriteTicket,
    centreTechnique: 'CTR Niamey (DSI)'
  });

  const handleCreerTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const cree: TicketMaintenance = {
      id: `TCK-0${tickets.length + 1}`,
      codeTicket: `TCK-CTR-2026-0${tickets.length + 44}`,
      equipementCode: nouveauTicket.equipementCode,
      typePanne: nouveauTicket.typePanne,
      descriptionDetaillee: nouveauTicket.description,
      priorite: nouveauTicket.priorite,
      statut: 'OUVERT',
      demandeurNom: `${currentUser.prenom} ${currentUser.nom}`,
      etablissement: currentUser.structureNom || 'Établissement Scolaire',
      region: currentUser.region || 'Niamey',
      dateOuverture: new Date().toLocaleDateString('fr-FR'),
      centreTechniqueAssigne: nouveauTicket.centreTechnique
    };
    setTickets([cree, ...tickets]);
    setIsNewTicketModalOpen(false);
    showToast(`Ticket ${cree.codeTicket} transmis au ${cree.centreTechniqueAssigne}. Notification envoyée au technicien de permanence.`);
  };

  const handleCloturerTicket = (tId: string) => {
    setTickets(tickets.map(t => {
      if (t.id === tId) {
        return {
          ...t,
          statut: 'RESOLU_CLOTURE',
          solutionAppliquee: 'Réparation validée avec succès par le CTR. Matériel réinstallé et testé conforme.'
        };
      }
      return t;
    }));
    showToast('Ticket clôturé avec succès et PV de remise en service enregistré.');
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="INVENTAIRE_MATERIEL"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Gestion du Parc Informatique & Ticketing Régional (CTR)"
      />

      {/* En-tête officiel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-100 text-blue-800 font-mono">
                DIRECTION DES SYSTÈMES D’INFORMATION (DSI) · 8 CTR
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                TRANSITION NUMÉRIQUE & MAINTENANCE HARDWARE
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Laptop className="w-7 h-7 text-blue-700" />
              Parc Informatique & Ticketing Technique Régional
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Supervision de la disponibilité des salles multimédias, serveurs locaux Kolibri et tablettes solaires, avec ticketing direct vers les Centres Techniques Régionaux (CTR) pour une maintenance rapide en milieu scolaire.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsNewTicketModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <Wrench className="w-4 h-4" />
              <span>Ouvrir un Ticket de Réparation</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-medium text-blue-800 block">Équipements Suivis</span>
            <div className="text-xl font-black text-blue-900 mt-0.5">{equipements.length} Actifs</div>
            <span className="text-[10px] text-blue-700">Inventaire MDM vérifié</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-medium text-emerald-800 block">Taux de Disponibilité</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">88.5%</div>
            <span className="text-[10px] text-emerald-700">Serveurs & PC opérationnels</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-medium text-amber-800 block">Tickets en Cours CTR</span>
            <div className="text-xl font-black text-amber-900 mt-0.5">
              {tickets.filter(t => t.statut !== 'RESOLU_CLOTURE').length} Ouverts
            </div>
            <span className="text-[10px] text-amber-700">Pris en charge sous 48h</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-medium text-purple-800 block">Centres Techniques (CTR)</span>
            <div className="text-xl font-black text-purple-900 mt-0.5">8 Régions</div>
            <span className="text-[10px] text-purple-700">Ateliers de maintenance DSI</span>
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
          onClick={() => setActiveTab('PARC_EQUIPEMENTS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'PARC_EQUIPEMENTS'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Laptop className="w-4 h-4" />
          <span>1. Parc d'Équipements Numériques ({equipements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('TICKETING_CTR')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'TICKETING_CTR'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Wrench className="w-4 h-4 text-amber-600" />
          <span>2. Ticketing de Maintenance CTR ({tickets.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('SALLES_KOLIBRI')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'SALLES_KOLIBRI'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Server className="w-4 h-4 text-emerald-700" />
          <span>3. Salles Multimédias & Serveurs Kolibri</span>
        </button>

        <button
          onClick={() => setActiveTab('TABLETTES_SOLAIRES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'TABLETTES_SOLAIRES'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Tablet className="w-4 h-4 text-purple-700" />
          <span>4. Tablettes Solaires Distribuées</span>
        </button>
      </div>

      {/* --- ONGLET 1: PARC D'ÉQUIPEMENTS --- */}
      {activeTab === 'PARC_EQUIPEMENTS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {equipements.map((eq) => (
              <div
                key={eq.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-400 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-500">{eq.codeInventaire}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      eq.statut === 'FONCTIONNEL' ? 'bg-emerald-100 text-emerald-800' :
                      eq.statut === 'PANNE_MINEURE' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {eq.statut.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 leading-tight">
                    {eq.marqueModele}
                  </h3>

                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div>Établissement : <strong className="text-slate-800">{eq.etablissement}</strong></div>
                    <div>Salle : {eq.salleNom}</div>
                    <div>Région : {eq.region} · CTR : <strong className="text-blue-800">{eq.centreTechniqueRegional}</strong></div>
                    <div className="text-[10px] text-slate-400 font-mono">N/S : {eq.numeroSerie}</div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    onClick={() => {
                      setNouveauTicket({
                        equipementCode: eq.codeInventaire,
                        typePanne: '',
                        description: '',
                        priorite: 'HAUTE',
                        centreTechnique: eq.centreTechniqueRegional
                      });
                      setIsNewTicketModalOpen(true);
                    }}
                    className="text-blue-800 font-bold hover:text-blue-900 flex items-center gap-1 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Déclarer Panne CTR</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2: TICKETING CTR --- */}
      {activeTab === 'TICKETING_CTR' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-600" />
                Demandes d'Intervention Technique Directes aux Centres Techniques Régionaux (CTR)
              </h3>
              <p className="text-xs text-slate-500">Traçabilité des réparations, pièces de rechange et remise en service</p>
            </div>
            <button
              onClick={() => setIsNewTicketModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs cursor-pointer"
            >
              Nouveau Ticket
            </button>
          </div>

          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-800">{t.codeTicket}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.priorite === 'CRITIQUE' ? 'bg-rose-100 text-rose-800' :
                      t.priorite === 'HAUTE' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      Priorité {t.priorite}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.statut === 'RESOLU_CLOTURE' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {t.statut.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <span className="text-slate-500">Ouvert le {t.dateOuverture} · Assigné à <strong>{t.centreTechniqueAssigne}</strong></span>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900">{t.typePanne} (Équipement : {t.equipementCode})</h4>
                  <p className="text-slate-600 text-[11px] mt-0.5">{t.descriptionDetaillee}</p>
                </div>

                {t.technicienResponsable && (
                  <div className="p-2.5 rounded bg-white border border-slate-200 text-[11px] text-slate-700">
                    <div>Technicien CTR : <strong>{t.technicienResponsable}</strong> (Résolution prévue : {t.dateResolutionPrevue})</div>
                    {t.solutionAppliquee && <div className="text-emerald-800 mt-0.5 font-semibold">Solution : {t.solutionAppliquee}</div>}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  {t.statut !== 'RESOLU_CLOTURE' && (
                    <button
                      onClick={() => handleCloturerTicket(t.id)}
                      className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Clôturer Ticket & Signer PV
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 3: SALLES MULTIMÉDIAS & KOLIBRI --- */}
      {activeTab === 'SALLES_KOLIBRI' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Server className="w-4 h-4 text-emerald-700" />
            Réseau National des Serveurs Locaux Kolibri (Pédagogie Hors-Ligne)
          </h3>
          <p className="text-xs text-slate-600">
            Les serveurs Kolibri permettent aux collèges et lycées sans accès internet de diffuser les contenus pédagogiques INDRAP et Khan Academy via un Wi-Fi local autonome.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <span className="font-bold text-emerald-900 block">Autonomie Solaire Intégrée</span>
              <p className="text-emerald-800">
                Chaque serveur dispose d'un onduleur et de batteries gel 200 Ah garantissant 8 heures de cours interactifs sans coupure.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
              <span className="font-bold text-blue-900 block">Synchronisation Différée SIGEA</span>
              <p className="text-blue-800">
                Téléversement hebdomadaire des résultats et temps de connexion des élèves lors des passages des missions d'inspection DREN.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 4: TABLETTES SOLAIRES DISTRIBUÉES --- */}
      {activeTab === 'TABLETTES_SOLAIRES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Tablet className="w-4 h-4 text-purple-700" />
            Tablettes Solaires Renforcées pour Écoles Rurales (Programme Zéro Fracture)
          </h3>

          <div className="space-y-3 text-xs">
            <p className="text-slate-600">
              Dotations aux élèves et enseignants avec coques antichoc, mini-panneaux solaires rechargeables pliables et préchargement des manuels en langues nationales.
            </p>
          </div>
        </div>
      )}

      {/* Modal Nouveau Ticket */}
      {isNewTicketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-blue-700" />
                Déclaration de Panne vers le Centre Technique Régional (CTR)
              </h3>
              <button onClick={() => setIsNewTicketModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreerTicket} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Code Inventaire Équipement</label>
                <input
                  type="text"
                  value={nouveauTicket.equipementCode}
                  onChange={(e) => setNouveauTicket({ ...nouveauTicket, equipementCode: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Centre Technique Régional (CTR) Destinataire</label>
                <select
                  value={nouveauTicket.centreTechnique}
                  onChange={(e) => setNouveauTicket({ ...nouveauTicket, centreTechnique: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                >
                  <option value="CTR Niamey (DSI)">CTR Niamey (DSI Siège)</option>
                  <option value="CTR Tillabéri (DSI)">CTR Tillabéri (DREN)</option>
                  <option value="CTR Maradi (DSI)">CTR Maradi (DREN)</option>
                  <option value="CTR Zinder (DSI)">CTR Zinder (DREN)</option>
                  <option value="CTR Tahoua (DSI)">CTR Tahoua (DREN)</option>
                  <option value="CTR Agadez (DSI)">CTR Agadez (DREN)</option>
                  <option value="CTR Diffa (DSI)">CTR Diffa (DREN)</option>
                  <option value="CTR Dosso (DSI)">CTR Dosso (DREN)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Symptôme / Type de Panne</label>
                <input
                  type="text"
                  placeholder="Ex: Ne démarre plus, écran cassé, batterie gonflée, perte signal VSAT..."
                  value={nouveauTicket.typePanne}
                  onChange={(e) => setNouveauTicket({ ...nouveauTicket, typePanne: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Niveau d'Urgence / Priorité</label>
                <select
                  value={nouveauTicket.priorite}
                  onChange={(e) => setNouveauTicket({ ...nouveauTicket, priorite: e.target.value as any })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                >
                  <option value="CRITIQUE">Critique (Salle entière bloquée)</option>
                  <option value="HAUTE">Haute (Serveur ou onduleur)</option>
                  <option value="NORMALE">Normale (Tablette individuelle)</option>
                  <option value="BASSE">Basse (Accessoire ou câble)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description Détaillée du Problème</label>
                <textarea
                  rows={3}
                  value={nouveauTicket.description}
                  onChange={(e) => setNouveauTicket({ ...nouveauTicket, description: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewTicketModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold cursor-pointer"
                >
                  Envoyer au CTR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
