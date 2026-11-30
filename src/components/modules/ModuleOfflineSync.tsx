import React, { useState, useEffect } from 'react';
import { 
  HardDriveDownload, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Layers, 
  Database,
  Trash2,
  Send,
  ShieldAlert,
  Activity,
  Zap,
  Radio,
  X,
  FileText,
  PlusCircle
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { OfflineSyncService, OfflineMutation } from '../../services/offlineSync';
import { AuditLogger } from '../../services/auditLogger';

interface ModuleOfflineSyncProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleOfflineSync: React.FC<ModuleOfflineSyncProps> = ({ currentUser, activeSubModule }) => {
  const [activeTab, setActiveTab] = useState<'QUEUE' | 'CONFLICTS' | 'DIAGNOSTIC'>('QUEUE');
  const [mutations, setMutations] = useState<OfflineMutation[]>([]);
  const [isOnline, setIsOnline] = useState(OfflineSyncService.isOnline());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{ successCount: number; errorCount: number } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isNewMutationModalOpen, setIsNewMutationModalOpen] = useState(false);
  const [isNewConflictModalOpen, setIsNewConflictModalOpen] = useState(false);

  // Formulaire Saisie Locale Hors-Ligne
  const [mutCategorie, setMutCategorie] = useState<'APPEL_JOURNALIER' | 'INSCRIPTION_PDI' | 'MOUVEMENT_CANTINE' | 'FICHE_INFRA_DEGRADEE' | 'ABSENCE_ENSEIGNANT'>('APPEL_JOURNALIER');
  const [mutEntite, setMutEntite] = useState('EP_DAN_BASKORE_UEI_MAR_0012');
  const [mutActeur, setMutActeur] = useState(`${currentUser.prenom} ${currentUser.nom}`);
  const [mutMatricule, setMutMatricule] = useState(currentUser.login.toUpperCase());
  const [mutRegion, setMutRegion] = useState('Maradi');
  const [mutVillage, setMutVillage] = useState('Dan Baskoré');
  const [mutQuantite, setMutQuantite] = useState(42);
  const [mutObservations, setMutObservations] = useState('');

  // Formulaire Arbitrage Conflit
  const [cfEntite, setCfEntite] = useState('REF_ELEVE');
  const [cfClef, setCfClef] = useState('NIG-ELE-2026-00914');
  const [cfConflit, setCfConflit] = useState('');
  const [cfRegle, setCfRegle] = useState('Priorité horodatage terrain validé par Inspection ICEP');
  const [cfArbitre, setCfArbitre] = useState(`${currentUser.prenom} ${currentUser.nom}`);

  // Sync activeSubModule with tabs
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'off_queue') setActiveTab('QUEUE');
    else if (activeSubModule === 'off_conflict') setActiveTab('CONFLICTS');
    else if (activeSubModule === 'off_stats') setActiveTab('DIAGNOSTIC');
  }, [activeSubModule]);

  const refreshList = () => {
    setMutations(OfflineSyncService.getMutations());
  };

  useEffect(() => {
    refreshList();
    const unsub = OfflineSyncService.subscribe((online) => {
      setIsOnline(online);
      refreshList();
    });
    return () => unsub();
  }, []);

  const handleSyncNow = async () => {
    setIsSyncing(true);
    const res = await OfflineSyncService.synchronizeAll();
    setSyncResult(res);
    refreshList();
    setIsSyncing(false);
  };

  const handleSaveCustomOfflineMutation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mutEntite.trim() || !mutActeur.trim()) {
      setToastMessage('Veuillez préciser l’entité cible et le nom de l’acteur terrain.');
      return;
    }
    const mappedType: OfflineMutation['type'] =
      mutCategorie === 'APPEL_JOURNALIER'
        ? 'APPEL_JOURNALIER'
        : mutCategorie === 'MOUVEMENT_CANTINE' || mutCategorie === 'ABSENCE_ENSEIGNANT'
        ? 'MODIFICATION'
        : 'CREATION';

    OfflineSyncService.addMutation({
      type: mappedType,
      entite: mutEntite.trim(),
      payload: {
        categorieMetier: mutCategorie,
        acteurTerrain: mutActeur.trim(),
        matriculeActeur: mutMatricule.trim(),
        region: mutRegion,
        villageOuZone: mutVillage.trim(),
        quantiteIndicateur: Number(mutQuantite),
        observations: mutObservations.trim() || 'Saisie hors-ligne horodatée.',
        date: new Date().toISOString()
      }
    });
    refreshList();
    setIsNewMutationModalOpen(false);
    setMutObservations('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'SAISIE_OFFLINE_TERRAIN',
      entite: mutEntite.trim(),
      entiteId: mutMatricule.trim(),
      donneesApres: JSON.stringify({ categorie: mutCategorie, region: mutRegion, quantite: mutQuantite })
    });
    setToastMessage(`Saisie locale (${mutCategorie}) chiffrée et ajoutée à la file d'attente.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Mock resolved conflicts for Titre IX (stateful)
  const [conflitsResolus, setConflitsResolus] = useState([
    {
      id: 'CONF-2026-081',
      date: '2026-09-29 14:22',
      entite: 'REF_ELEVE',
      clef: 'NIG-ELE-2026-00452',
      conflit: 'Modification simultanée du statut de présence (École rurale vs DREN)',
      regleAppliquee: 'LWW (Last-Write-Wins avec priorité à la signature de l\'enseignant terrain)',
      statut: 'RESOLU_AUTO'
    },
    {
      id: 'CONF-2026-082',
      date: '2026-09-28 09:15',
      entite: 'REF_STRUCTURE_STOCK',
      clef: 'STOCK-CANTINE-TAH-04',
      conflit: 'Décompte sacs de riz PAM en double saisie suite à coupure réseau',
      regleAppliquee: 'Réconciliation par somme arithmétique et contrôle d\'unicité de bon de livraison',
      statut: 'RESOLU_AUTO'
    },
    {
      id: 'CONF-2026-083',
      date: '2026-09-27 16:40',
      entite: 'REF_AFFECTATION',
      clef: 'AFF-2026-0112',
      conflit: 'Changement de poste validé hors-ligne avant réaffectation centrale',
      regleAppliquee: 'Arbitrage hiérarchique DRH automatique avec historisation WORM',
      statut: 'ARBITRE_DRH'
    }
  ]);

  const handleSaveArbitrageConflit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfConflit.trim() || !cfClef.trim()) {
      setToastMessage('Veuillez décrire le conflit et sa clé d’enregistrement.');
      return;
    }
    const created = {
      id: `CONF-2026-${(conflitsResolus.length + 84).toString().padStart(3, '0')}`,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      entite: cfEntite,
      clef: cfClef.trim(),
      conflit: cfConflit.trim(),
      regleAppliquee: `${cfRegle.trim()} (Arbitré par ${cfArbitre.trim()})`,
      statut: 'ARBITRE_MANUEL'
    };
    setConflitsResolus(prev => [created, ...prev]);
    setIsNewConflictModalOpen(false);
    setCfConflit('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ARBITRAGE_CONFLIT_MDM_OFFLINE',
      entite: cfEntite,
      entiteId: created.id,
      donneesApres: JSON.stringify(created)
    });
    setToastMessage(`Arbitrage ${created.id} consigné et scellé dans le journal WORM.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="bg-emerald-900 text-white p-3 rounded-lg flex items-center justify-between text-xs font-bold shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-white hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Titre IX.3 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Titre IX.3 CCT · Offline-First & Low-Tech
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Zones Blanches & Continuité Territoriale du Service Public
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Gestionnaire du Mode Hors-Ligne & Synchronisation Différée
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Le SIGEA garantit la continuité de service pour chaque enseignant et directeur même sans connexion internet. Les données saisies localement sont chiffrées puis réconciliées dès reconnexion.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSyncNow}
              disabled={isSyncing || mutations.filter(m => m.statut === 'EN_ATTENTE').length === 0}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Synchronisation en cours...' : 'Synchroniser la File'}
            </button>
          </div>
        </div>

        {/* State Banner */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">État de la Liaison Réseau :</span>
            {isOnline ? (
              <span className="flex items-center gap-1.5 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                <Wifi className="w-3.5 h-3.5" /> En Ligne (Serveur Central MEN connecté)
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                <WifiOff className="w-3.5 h-3.5" /> Hors-Ligne (Stockage local sécurisé actif)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsNewMutationModalOpen(true)}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Saisie Locale Terrain Hors-Ligne
            </button>
          </div>
        </div>

        {/* Sub-module Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('QUEUE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'QUEUE'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            File d'Attente des Mutations
          </button>
          <button
            onClick={() => setActiveTab('CONFLICTS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'CONFLICTS'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Journal des Conflits Résolus
          </button>
          <button
            onClick={() => setActiveTab('DIAGNOSTIC')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'DIAGNOSTIC'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Diagnostic Réseau & Bande Passante
          </button>
        </div>
      </div>

      {syncResult && (
        <div className="p-4 bg-emerald-100 text-emerald-900 rounded-xl text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>Synchronisation terminée : {syncResult.successCount} opération(s) intégrée(s) au Master Data Management national.</span>
          </div>
          <button onClick={() => setSyncResult(null)} className="text-emerald-800 hover:underline">
            Fermer
          </button>
        </div>
      )}

      {/* TAB 1: FILE D'ATTENTE */}
      {activeTab === 'QUEUE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                File d'Attente des Mutations Locales (Stockage SQLite/LocalStorage Chiffré)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Journal local horodaté avec reprise après échec automatique
              </p>
            </div>
            <span className="text-xs font-bold font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded">
              {mutations.filter(m => m.statut === 'EN_ATTENTE').length} en attente
            </span>
          </div>

          {mutations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Aucune mutation locale en attente. Toutes les données sont synchronisées avec le serveur national.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Identifiant Mutation</th>
                    <th className="py-2.5 px-3">Horodatage Local</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Entité Cible</th>
                    <th className="py-2.5 px-3">Détail Payload</th>
                    <th className="py-2.5 px-3 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {mutations.map(m => (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-slate-900">
                        {m.id}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">
                        {new Date(m.timestamp).toLocaleTimeString('fr-FR')}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                          {m.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-700">
                        {m.entite}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[10px] text-slate-500 max-w-xs truncate">
                        {JSON.stringify(m.payload)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          m.statut === 'SYNCHRONISE' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {m.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CONFLITS RESOLUS */}
      {activeTab === 'CONFLICTS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Journal des Conflits de Données Résolus (Algorithme MDM & LWW)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Traçabilité des arbitrages automatiques et manuels conformément au Titre IX
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsNewConflictModalOpen(true)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Arbitrer un Conflit</span>
              </button>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                100% Résolus sans Perte
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {conflitsResolus.map(c => (
              <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {c.id}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{c.entite} — {c.clef}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">{c.date}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                  <div className="bg-white p-2.5 rounded border border-slate-200">
                    <strong className="text-slate-600 block text-[11px] mb-0.5">Origine de la Collision :</strong>
                    <p className="text-slate-800">{c.conflit}</p>
                  </div>
                  <div className="bg-emerald-50/50 p-2.5 rounded border border-emerald-200">
                    <strong className="text-emerald-900 block text-[11px] mb-0.5">Règle de Réconciliation CCT :</strong>
                    <p className="text-emerald-950 font-medium">{c.regleAppliquee}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DIAGNOSTIC RESEAU */}
      {activeTab === 'DIAGNOSTIC' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Diagnostic Réseau, Compression & Économie de Bande Passante (Low-Tech Sahel)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Optimisation spécifique pour liaisons satellites VSAT et modems 2G/3G ruraux
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded">
              Compression Brotli Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-medium block">Taux de Compression Données</span>
              <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">82.4 %</div>
              <p className="text-[11px] text-slate-500 mt-1">Payloads compressés avant envoi en file</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-medium block">Latence Moyenne Estimée</span>
              <div className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">48 ms</div>
              <p className="text-[11px] text-slate-500 mt-1">Serveur Niamey Hub Central MEN</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-medium block">Taille Moyenne d'un Appel Journalier</span>
              <div className="text-2xl font-black text-blue-700 mt-1 tabular-nums">1.2 Ko</div>
              <p className="text-[11px] text-slate-500 mt-1">Compatible réseau SMS / GPRS rural</p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL NOUVELLE SAISIE LOCALE HORS-LIGNE */}
      {isNewMutationModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Enregistrer une Saisie Locale Hors-Ligne</h3>
              <button onClick={() => setIsNewMutationModalOpen(false)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveCustomOfflineMutation} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Activité Terrain</label>
                  <select value={mutCategorie} onChange={(e) => setMutCategorie(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    <option value="APPEL_JOURNALIER">Appel Journalier Classe</option>
                    <option value="INSCRIPTION_PDI">Inscription Élève PDI</option>
                    <option value="MOUVEMENT_CANTINE">Mouvement Stock Cantine</option>
                    <option value="FICHE_INFRA_DEGRADEE">Fiche Infrastructure Dégradée</option>
                    <option value="ABSENCE_ENSEIGNANT">Absence / Remplacement Enseignant</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Entité / Code UEI Cible *</label>
                  <input type="text" required value={mutEntite} onChange={(e) => setMutEntite(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Acteur Saisissant *</label>
                  <input type="text" required value={mutActeur} onChange={(e) => setMutActeur(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Matricule Acteur</label>
                  <input type="text" value={mutMatricule} onChange={(e) => setMutMatricule(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Région</label>
                  <select value={mutRegion} onChange={(e) => setMutRegion(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    {['Maradi', 'Tillabéri', 'Zinder', 'Tahoua', 'Dosso', 'Niamey', 'Diffa', 'Agadez'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Village / Zone</label>
                    <input type="text" value={mutVillage} onChange={(e) => setMutVillage(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Quantité / Effectif</label>
                    <input type="number" min={0} value={mutQuantite} onChange={(e) => setMutQuantite(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Observations Terrain</label>
                  <textarea rows={2} value={mutObservations} onChange={(e) => setMutObservations(e.target.value)} placeholder="Détails capturés sans connexion..." className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewMutationModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer">Chiffrer & Mettre en File</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ARBITRAGE CONFLIT MDM */}
      {isNewConflictModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Enregistrer un Arbitrage de Conflit MDM</h3>
              <button onClick={() => setIsNewConflictModalOpen(false)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveArbitrageConflit} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Entité Référentielle</label>
                  <select value={cfEntite} onChange={(e) => setCfEntite(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    <option value="REF_ELEVE">REF_ELEVE</option>
                    <option value="REF_STRUCTURE_STOCK">REF_STRUCTURE_STOCK</option>
                    <option value="REF_AFFECTATION">REF_AFFECTATION</option>
                    <option value="REF_INFRASTRUCTURE">REF_INFRASTRUCTURE</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Clé d'Enregistrement *</label>
                  <input type="text" required value={cfClef} onChange={(e) => setCfClef(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Description de la Collision *</label>
                  <textarea rows={2} required value={cfConflit} onChange={(e) => setCfConflit(e.target.value)} placeholder="Ex: Double saisie de réception de manuels hors-ligne..." className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Règle Appliquée</label>
                  <input type="text" value={cfRegle} onChange={(e) => setCfRegle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Acteur Arbitre</label>
                  <input type="text" value={cfArbitre} onChange={(e) => setCfArbitre(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewConflictModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">Sceller Arbitrage WORM</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
