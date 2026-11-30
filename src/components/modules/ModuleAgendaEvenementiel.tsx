// Module Agenda Événementiel & Gestion du Télétravail - SIGEA Niger
// Calendrier républicain des examens, conférences pédagogiques et réunions interministérielles
// Gestion du télétravail, roulement des équipes et circuit de validation hiérarchique

import React, { useState, useMemo } from 'react';
import {
  Calendar,
  CalendarDays,
  Laptop,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  PlusCircle,
  Filter,
  Search,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Send,
  Sparkles,
  FileText,
  Check,
  X,
  Share2,
  Printer
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

export type TypeEvenementAgenda = 'EXAMEN_NATIONAL' | 'CONFERENCE_PEDAGOGIQUE' | 'REUNION_MINISTERIELLE' | 'AUDIT_TERRAIN' | 'SESSION_COMMUNAUTAIRE';
export type StatutDemandeTeletravail = 'EN_ATTENTE_N1' | 'APPROUVEE' | 'REFUSEE';

export interface EvenementAgenda {
  id: string;
  titre: string;
  type: TypeEvenementAgenda;
  dateDebut: string;
  dateFin: string;
  heure: string;
  lieu: string;
  cibleActeurs: string[];
  description: string;
  estPrioritaire: boolean;
  lienVisioconference?: string;
}

export interface DemandeTeletravail {
  id: string;
  agentNom: string;
  matricule: string;
  direction: string;
  poste: string;
  joursDemandes: string[]; // Ex: ["Lundi 09/02", "Mercredi 11/02"]
  motif: string;
  objectifsTravail: string;
  dateSoumission: string;
  statut: StatutDemandeTeletravail;
  superieurNom: string;
  commentaireVisa?: string;
}

interface ModuleAgendaEvenementielProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleAgendaEvenementiel: React.FC<ModuleAgendaEvenementielProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Navigation par onglets
  const [activeTab, setActiveTab] = useState<'AGENDA' | 'TELETRAVAIL' | 'ROULEMENT_EQUIPES' | 'VALIDATIONS'>('AGENDA');

  // Filtres
  const [filterTypeEvt, setFilterTypeEvt] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isNewEvtModalOpen, setIsNewEvtModalOpen] = useState(false);
  const [isNewTeletravailModalOpen, setIsNewTeletravailModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'age_agenda') setActiveTab('AGENDA');
    else if (activeSubModule === 'age_teletravail') setActiveTab('TELETRAVAIL');
    else if (activeSubModule === 'age_roulement') setActiveTab('ROULEMENT_EQUIPES');
    else if (activeSubModule === 'age_validation') setActiveTab('VALIDATIONS');
  }, [activeSubModule]);

  // Événements républicains officiels
  const [evenements, setEvenements] = useState<EvenementAgenda[]>([
    {
      id: 'EVT-01',
      titre: 'Session Nationale des Épreuves Écrites du BEPC 2026',
      type: 'EXAMEN_NATIONAL',
      dateDebut: '15/06/2026',
      dateFin: '19/06/2026',
      heure: '08:00 - 17:00',
      lieu: 'Tous les centres d’examen du Niger',
      cibleActeurs: ['Inspecteurs', 'Enseignants Surveillants', 'Élèves de 3ème'],
      description: 'Déroulement simultané sur toute l’étendue du territoire national des épreuves écrites homologuées par la DECO.',
      estPrioritaire: true
    },
    {
      id: 'EVT-02',
      titre: 'Conférence Pédagogique Annuelle CAPED (Didactique des Sciences)',
      type: 'CONFERENCE_PEDAGOGIQUE',
      dateDebut: '18/02/2026',
      dateFin: '20/02/2026',
      heure: '09:00 - 16:30',
      lieu: 'Auditorium INDRAP Niamey & Retransmission DREN',
      cibleActeurs: ['Professeurs de Sciences', 'Conseillers Pédagogiques', 'Directeurs'],
      description: 'Ateliers pratiques sur l’usage des kits solaires et la numérisation des laboratoires scientifiques scolaires.',
      estPrioritaire: false,
      lienVisioconference: 'https://visio.education.ne/caped-2026'
    },
    {
      id: 'EVT-03',
      titre: 'Conseil de Cabinet Ministériel Extraordinaire : Arbitrage LOLF',
      type: 'REUNION_MINISTERIELLE',
      dateDebut: '12/02/2026',
      dateFin: '12/02/2026',
      heure: '10:00 - 13:00',
      lieu: 'Salle des Banquets du Ministère (Cabinet MEN)',
      cibleActeurs: ['Ministre', 'Secrétaire Général', 'Directeurs Centraux', 'DRFM'],
      description: 'Validation finale des dotations en tables-bancs et réquisitions d’urgence pour la rentrée du 2nd semestre.',
      estPrioritaire: true
    }
  ]);

  // Demandes de télétravail
  const [demandesTeletravail, setDemandesTeletravail] = useState<DemandeTeletravail[]>([
    {
      id: 'TT-2026-001',
      agentNom: `${currentUser.prenom} ${currentUser.nom}`,
      matricule: currentUser.matricule,
      direction: 'Direction Générale des Enseignements (DGE)',
      poste: currentUser.role,
      joursDemandes: ['Jeudi 12/02/2026', 'Vendredi 13/02/2026'],
      motif: 'Rédaction du rapport consolidé des indicateurs TBS/TNS et analyse sectorielle',
      objectifsTravail: 'Finaliser le projet de directive sur l’orientation des bacheliers sans interruption téléphonique.',
      dateSoumission: '04/02/2026',
      statut: 'APPROUVEE',
      superieurNom: 'M. le Secrétaire Général du MEN',
      commentaireVisa: 'Accordé. Continuité de service assurée par le directeur adjoint.'
    },
    {
      id: 'TT-2026-002',
      agentNom: 'Moussa Oumarou',
      matricule: 'MAT-FP-2019-892',
      direction: 'Direction des Ressources Humaines (DRH)',
      poste: 'Chef de Division Mobilité & Mutations',
      joursDemandes: ['Lundi 09/02/2026', 'Mardi 10/02/2026'],
      motif: 'Dépouillement des 1 400 fiches de mutation des enseignants du primaire',
      objectifsTravail: 'Calcul du barème national des points de mutation sur la base de données SIGEA.',
      dateSoumission: '05/02/2026',
      statut: 'EN_ATTENTE_N1',
      superieurNom: 'Directeur des Ressources Humaines'
    }
  ]);

  // Formulaire nouvelle demande télétravail
  const [newTTForm, setNewTTForm] = useState({
    jours: 'Jeudi et Vendredi',
    motif: 'Rédaction et synthèse de documents stratégiques',
    objectifs: 'Traiter les dossiers d\'instruction dématérialisés en cours'
  });

  // Approbation hiérarchique
  const handleApprouverDemande = (id: string) => {
    setDemandesTeletravail(prev =>
      prev.map(d => (d.id === id ? { ...d, statut: 'APPROUVEE', commentaireVisa: 'Accord hiérarchique validé.' } : d))
    );
    showToast('Demande de télétravail approuvée avec succès.');
  };

  const handleRefuserDemande = (id: string) => {
    setDemandesTeletravail(prev =>
      prev.map(d => (d.id === id ? { ...d, statut: 'REFUSEE', commentaireVisa: 'Présence physique requise en raison des réunions plénières.' } : d))
    );
    showToast('Demande de télétravail refusée.');
  };

  const handleCreerDemande = (e: React.FormEvent) => {
    e.preventDefault();
    const created: DemandeTeletravail = {
      id: `TT-${Date.now()}`,
      agentNom: `${currentUser.prenom} ${currentUser.nom}`,
      matricule: currentUser.matricule,
      direction: 'Cabinet du Ministre',
      poste: currentUser.role,
      joursDemandes: [newTTForm.jours],
      motif: newTTForm.motif,
      objectifsTravail: newTTForm.objectifs,
      dateSoumission: new Date().toLocaleDateString('fr-FR'),
      statut: 'EN_ATTENTE_N1',
      superieurNom: 'Supérieur Hiérarchique N+1'
    };
    setDemandesTeletravail(prev => [created, ...prev]);
    setIsNewTeletravailModalOpen(false);
    showToast('Votre demande de télétravail a été soumise au circuit hiérarchique.');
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
        activeSubMenuLabel="Agenda Événementiel & Organisation du Travail"
        onNavigateToModule={onNavigateToModule}
      />

      {/* Bannière principale */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <Calendar className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Agenda Ministériel Synchronisé & Organisation Administrative
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Notes de Service Fonction Publique & Examens
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Agenda Événementiel & Gestion du Télétravail
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Supervision unifiée du calendrier des examens nationaux, conférences pédagogiques et réunions interministérielles, combinée au module de gestion du télétravail, du roulement des équipes et des validations hiérarchiques.
            </p>
          </div>

          {/* Synthèse KPI */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Événements Planifiés</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">{evenements.length}</div>
              <div className="text-[10px] text-white/90 font-medium">Synchro républicaine</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Agents en Télétravail</div>
              <div className="text-2xl font-black text-white tabular-nums">
                {demandesTeletravail.filter(d => d.statut === 'APPROUVEE').length}
              </div>
              <div className="text-[10px] text-emerald-200 font-semibold">Roulement 50% max</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Visas en Attente</div>
              <div className="text-2xl font-black text-rose-300 tabular-nums">
                {demandesTeletravail.filter(d => d.statut === 'EN_ATTENTE_N1').length}
              </div>
              <div className="text-[10px] text-white/90 font-medium">À instruire</div>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('AGENDA')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'AGENDA'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Calendrier Républicain & Événements</span>
          </button>

          <button
            onClick={() => setActiveTab('TELETRAVAIL')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'TELETRAVAIL'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Laptop className="w-4 h-4" />
            <span>Demandes de Télétravail des Agents</span>
          </button>

          <button
            onClick={() => setActiveTab('ROULEMENT_EQUIPES')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'ROULEMENT_EQUIPES'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Planning de Roulement des Équipes</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : AGENDA RÉPUBLICAIN */}
      {activeTab === 'AGENDA' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-amber-600" />
              <span>Calendrier Officiel des Échéances & Conférences ({evenements.length})</span>
            </h3>

            <button
              onClick={() => showToast('Calendrier synchronisé vers Outlook / Google Calendar (.ics).')}
              className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Exporter Flux iCal / WebCal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {evenements.map(evt => (
              <div key={evt.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {evt.type.replace(/_/g, ' ')}
                      </span>
                      {evt.estPrioritaire && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          Échéance Impérative
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-black text-slate-900">{evt.titre}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{evt.description}</p>

                    <div className="text-[11px] text-slate-500 pt-1 flex flex-wrap items-center gap-3">
                      <span>Lieu : <strong>{evt.lieu}</strong></span>
                      <span>•</span>
                      <span>Heure : <strong>{evt.heure}</strong></span>
                      <span>•</span>
                      <span>Cibles : <strong>{evt.cibleActeurs.join(', ')}</strong></span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-black text-amber-900 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200">
                      Du {evt.dateDebut} au {evt.dateFin}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 2 : DEMANDES DE TÉLÉTRAVAIL */}
      {activeTab === 'TELETRAVAIL' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Laptop className="w-4 h-4 text-emerald-600" />
              <span>Demandes de Télétravail & Suivi Hiérarchique ({demandesTeletravail.length})</span>
            </h3>

            <button
              onClick={() => setIsNewTeletravailModalOpen(true)}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Nouvelle Demande de Télétravail</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {demandesTeletravail.map(dt => (
              <div key={dt.id} className="p-5 space-y-3 hover:bg-slate-50">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{dt.agentNom}</span>
                      <span className="text-[10px] text-slate-500">({dt.poste} - {dt.direction})</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        dt.statut === 'APPROUVEE' ? 'bg-emerald-100 text-emerald-800' :
                        dt.statut === 'REFUSEE' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {dt.statut.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="text-xs text-slate-700">
                      <strong>Jours sollicités :</strong> {dt.joursDemandes.join(', ')}
                    </div>
                    <div className="text-xs text-slate-600">
                      <strong>Motif :</strong> {dt.motif}
                    </div>
                    <div className="text-xs text-slate-600">
                      <strong>Livrables attendus :</strong> {dt.objectifsTravail}
                    </div>

                    {dt.commentaireVisa && (
                      <div className="p-2.5 bg-slate-50 rounded-lg text-xs text-slate-800 mt-2 border border-slate-200">
                        <strong>Avis hiérarchique ({dt.superieurNom}) :</strong> {dt.commentaireVisa}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                    {dt.statut === 'EN_ATTENTE_N1' && (
                      <>
                        <button
                          onClick={() => handleApprouverDemande(dt.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approuver</span>
                        </button>
                        <button
                          onClick={() => handleRefuserDemande(dt.id)}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Refuser</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 3 : PLANNING DE ROULEMENT */}
      {activeTab === 'ROULEMENT_EQUIPES' && (
        <div className="space-y-4">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600" />
              <span>Tableau de Roulement Hebdomadaire Présentiel / Distanciel</span>
            </h3>
            <p className="text-xs text-slate-600">
              Conformément à la note de service du Ministère, au moins 50% des effectifs doivent être physiquement présents chaque jour pour garantir l'accueil du public et le fonctionnement opérationnel des services.
            </p>

            <div className="grid grid-cols-5 gap-3 text-center text-xs">
              {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'].map((jour, i) => (
                <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-800">{jour}</div>
                  <div className="text-[10px] text-emerald-700 font-bold bg-emerald-50 py-1 rounded">
                    Présentiel : 85%
                  </div>
                  <div className="text-[10px] text-blue-700 font-bold bg-blue-50 py-1 rounded">
                    Télétravail : 15%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL : NOUVELLE DEMANDE TÉLÉTRAVAIL */}
      {isNewTeletravailModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-xs">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Laptop className="w-4 h-4 text-emerald-600" />
                Formuler une Demande de Télétravail
              </h3>
              <button
                onClick={() => setIsNewTeletravailModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreerDemande} className="p-6 space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Jours sollicités (max 2 jours/semaine) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Jeudi et Vendredi prochain"
                  value={newTTForm.jours}
                  onChange={e => setNewTTForm({ ...newTTForm, jours: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Motif de la demande *</label>
                <input
                  type="text"
                  required
                  value={newTTForm.motif}
                  onChange={e => setNewTTForm({ ...newTTForm, motif: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Objectifs de production & livrables mesurables *
                </label>
                <textarea
                  rows={3}
                  required
                  value={newTTForm.objectifs}
                  onChange={e => setNewTTForm({ ...newTTForm, objectifs: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewTeletravailModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg font-bold cursor-pointer"
                >
                  Soumettre pour Visa Hiérarchique
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
