import React, { useState, useEffect } from 'react';
import {
  Network,
  ShieldCheck,
  Building2,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
  Lock,
  Unlock,
  Save,
  RotateCcw,
  Plus,
  Send,
  FileText,
  Sliders,
  Scale
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  SigeaOrganigrammeGovernanceService,
  NiveauOrganigrammeConfig,
  RegleRemonteeDonnees,
  OrdreHierarchiqueInstance,
  GovernanceOrganigrammeConfig
} from '../../../services/sigeaOrganigrammeGovernanceService';
import { PRESET_USERS } from '../../../data/masterData';

interface ParametrageOrganigrammeGouvernanceMENProps {
  currentUser: SIGEAUser;
}

export const ParametrageOrganigrammeGouvernanceMEN: React.FC<ParametrageOrganigrammeGouvernanceMENProps> = ({
  currentUser
}) => {
  const [config, setConfig] = useState<GovernanceOrganigrammeConfig>(
    SigeaOrganigrammeGovernanceService.getConfig()
  );
  const [niveaux, setNiveaux] = useState<NiveauOrganigrammeConfig[]>(
    SigeaOrganigrammeGovernanceService.getNiveaux()
  );
  const [regles, setRegles] = useState<RegleRemonteeDonnees[]>(
    SigeaOrganigrammeGovernanceService.getReglesRemontee()
  );
  const [ordres, setOrdres] = useState<OrdreHierarchiqueInstance[]>(
    SigeaOrganigrammeGovernanceService.getOrdres()
  );

  const [activeSubTab, setActiveSubTab] = useState<
    'ORGANIGRAMME_STRUCTURE' | 'REMONTEE_DONNEES' | 'ORDRES_DESCENDANTS' | 'CLOISONNEMENT_REGIONAL' | 'SIMULATEUR_AUDIT'
  >('CLOISONNEMENT_REGIONAL');

  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [executingOrdreId, setExecutingOrdreId] = useState<string | null>(null);
  const [justificatifInput, setJustificatifInput] = useState<string>('');

  // Formulaire nouvel ordre hiérarchique
  const [showNewOrdreModal, setShowNewOrdreModal] = useState(false);
  const [newOrdreForm, setNewOrdreForm] = useState({
    referenceOrdre: `CIRC/MEN/CAB/${new Date().getFullYear()}/${Math.floor(Math.random() * 900 + 100)}`,
    titre: '',
    instructions: '',
    destinataireRegion: 'National',
    typeOrdre: 'CIRCULAIRE_MINISTERIELLE' as const,
    priorite: 'HAUTE' as const,
    delaiJours: 7
  });

  // Simulateur de droits & visibilité
  const [simulationUserIndex, setSimulationUserIndex] = useState<number>(0);
  const simUser = PRESET_USERS[simulationUserIndex] || currentUser;
  const simPerimetre = SigeaOrganigrammeGovernanceService.getPerimetreRegional(simUser);
  const simPeutVoirTout = SigeaOrganigrammeGovernanceService.peutVoirToutesRegions(simUser);

  const handleSaveConfig = () => {
    SigeaOrganigrammeGovernanceService.saveConfig(config);
    setSaveSuccessMsg('Configuration de l\'organigramme et de la gouvernance enregistrée avec succès.');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleToggleNiveauVueNationale = (niveauNum: number) => {
    const currentList = config.niveauxAutorisesVueNationale;
    let nextList: number[];
    if (currentList.includes(niveauNum)) {
      nextList = currentList.filter((n) => n !== niveauNum);
    } else {
      nextList = [...currentList, niveauNum].sort((a, b) => a - b);
    }
    const updated = { ...config, niveauxAutorisesVueNationale: nextList };
    setConfig(updated);
    SigeaOrganigrammeGovernanceService.saveConfig(updated);
  };

  const handleCreateOrdre = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrdreForm.titre || !newOrdreForm.instructions) return;

    const dateNow = new Date();
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() + newOrdreForm.delaiJours);

    const ordre: OrdreHierarchiqueInstance = {
      id: `ORD-${Date.now()}`,
      referenceOrdre: newOrdreForm.referenceOrdre,
      emetteurNom: `${currentUser.prenom} ${currentUser.nom}`,
      emetteurRole: currentUser.role,
      emetteurNiveau: currentUser.niveau || 0,
      destinataireRegion: newOrdreForm.destinataireRegion,
      destinataireNiveaux: [9, 12, 13, 16],
      titre: newOrdreForm.titre,
      instructions: newOrdreForm.instructions,
      typeOrdre: newOrdreForm.typeOrdre,
      priorite: newOrdreForm.priorite === 'HAUTE' ? 'HAUTE' : 'NORMALE',
      dateEmission: dateNow.toISOString(),
      delaiLimite: dateLimit.toISOString(),
      statutExecution: 'EN_ATTENTE_ACCUSE',
      accuseReceptionPar: []
    };

    SigeaOrganigrammeGovernanceService.emettreOrdre(ordre);
    setOrdres(SigeaOrganigrammeGovernanceService.getOrdres());
    setShowNewOrdreModal(false);
    setNewOrdreForm({
      referenceOrdre: `CIRC/MEN/CAB/${new Date().getFullYear()}/${Math.floor(Math.random() * 900 + 100)}`,
      titre: '',
      instructions: '',
      destinataireRegion: 'National',
      typeOrdre: 'CIRCULAIRE_MINISTERIELLE',
      priorite: 'HAUTE',
      delaiJours: 7
    });
  };

  const handleAccuserReception = (ordreId: string) => {
    SigeaOrganigrammeGovernanceService.accuserReceptionOrdre(
      ordreId,
      `${currentUser.prenom} ${currentUser.nom} (${currentUser.structureNom})`
    );
    setOrdres(SigeaOrganigrammeGovernanceService.getOrdres());
  };

  const handleExecuterOrdre = (ordreId: string) => {
    setExecutingOrdreId(ordreId);
    setJustificatifInput('');
  };

  const handleConfirmExecuterOrdre = (ordreId: string) => {
    const clean = justificatifInput.trim();
    if (!clean) return;
    SigeaOrganigrammeGovernanceService.executerOrdre(ordreId, clean);
    setOrdres(SigeaOrganigrammeGovernanceService.getOrdres());
    setExecutingOrdreId(null);
    setJustificatifInput('');
    setSaveSuccessMsg('Preuve d\'exécution officielle enregistrée dans le journal d\'audit.');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Bannière institutionnelle officielle */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                Décret N° 2021-349/PRN · Arrêtés 0116 & 0117/MEN
              </span>
              <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                Architecture Administrative, Technique & Territoriale
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 mt-1 flex items-center gap-2">
              <Network className="w-5 h-5 text-emerald-700" />
              Paramétrage Organigramme MEN, Remontée des Données & Cloisonnement Régional
            </h2>
            <p className="text-xs text-slate-600 max-w-4xl mt-0.5">
              Configuration de la chaîne de commandement en 23 niveaux : chaque subordonné suit et respecte la remontée descendante et ascendante des données vers son supérieur hiérarchique, et exécute scrupuleusement les ordres reçus. Chaque région gère exclusivement son personnel et ses établissements, tandis que la hiérarchie centrale nationale conserve la vision globale.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSaveConfig}
              className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Sauvegarder Configuration</span>
            </button>
          </div>
        </div>

        {saveSuccessMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Sous-onglets de navigation compacts */}
        <div className="flex flex-wrap items-center gap-1.5 py-1.5 gap-y-1 border-t border-slate-100 ">
          <button
            type="button"
            onClick={() => setActiveSubTab('CLOISONNEMENT_REGIONAL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'CLOISONNEMENT_REGIONAL'
                ? 'bg-emerald-800 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>1. Cloisonnement Régional & Visibilité ({SigeaOrganigrammeGovernanceService.REGIONS_OFFICIELLES.length} Régions)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('REMONTEE_DONNEES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'REMONTEE_DONNEES'
                ? 'bg-emerald-800 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
            <span>2. Remontée des Données (Bas vers Haut) ({regles.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('ORDRES_DESCENDANTS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'ORDRES_DESCENDANTS'
                ? 'bg-emerald-800 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ArrowDownRight className="w-3.5 h-3.5 text-amber-400" />
            <span>3. Ordres & Directives Descendants ({ordres.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('ORGANIGRAMME_STRUCTURE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'ORGANIGRAMME_STRUCTURE'
                ? 'bg-emerald-800 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>4. Niveaux & Lignes Hiérarchiques ({niveaux.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('SIMULATEUR_AUDIT')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'SIMULATEUR_AUDIT'
                ? 'bg-emerald-800 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>5. Simulateur d'Étanchéité Territoriale</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : CLOISONNEMENT RÉGIONAL & VISIBILITÉ STRICTE */}
      {activeSubTab === 'CLOISONNEMENT_REGIONAL' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-500">Cloisonnement Territorial</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  config.modeCloisonnementRegionalStrict ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {config.modeCloisonnementRegionalStrict ? 'ACTIF (Strict)' : 'DÉSACTIVÉ'}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Garantit que chaque DREN (Agadez, Diffa, Dosso, Maradi, Niamey, Tahoua, Tillabéri, Zinder) ne visualise et ne gère que son personnel, ses budgets et ses écoles.
              </p>
              <button
                type="button"
                onClick={() => {
                  const updated = {
                    ...config,
                    modeCloisonnementRegionalStrict: !config.modeCloisonnementRegionalStrict
                  };
                  setConfig(updated);
                  SigeaOrganigrammeGovernanceService.saveConfig(updated);
                }}
                className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-lg transition"
              >
                {config.modeCloisonnementRegionalStrict ? 'Assouplir pour tests' : 'Activer le mode strict légal'}
              </button>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-500">Hiérarchie Nationale Autorisée</span>
                <span className="text-xs font-black text-blue-700 font-mono">
                  {config.niveauxAutorisesVueNationale.length} Niveaux Centraux
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Seuls les niveaux habilités (Niveau 0 à 8 : Ministre, Cabinet, SG, DGE, DEP, DPPP, DRH, DFM, Admin) peuvent commuter entre toutes les régions.
              </p>
              <div className="flex flex-wrap gap-1">
                {config.niveauxAutorisesVueNationale.map((niv) => (
                  <span key={niv} className="px-1.5 py-0.5 bg-blue-50 text-blue-800 font-bold text-[10px] rounded border border-blue-200">
                    Niv {niv}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-500">Saut d'Échelon Interdit</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                  {config.bloquerSautEchelonRemontee ? 'VERROUILLÉ' : 'OUVERT'}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Interdit à une école de téléverser directement au niveau national sans visa intermédiaire de l'Inspection (IES) et de la Direction Régionale (DREN).
              </p>
              <div className="text-[10px] text-slate-400 font-mono">
                Conformité : Article 1.8 & Titre II CCT
              </div>
            </div>
          </div>

          {/* Tableau des 8 Régions du Niger et leur statut d'isolation */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Périmètres Régionaux Déconcentrés (8 Régions du Niger)
                </h3>
                <p className="text-xs text-slate-500">
                  Chaque région dispose de sa propre base partitionnée d'établissements, d'agents et de livrables.
                </p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold">
                8 Régions Actives
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase font-black text-[10px]">
                  <tr>
                    <th className="p-3">Région</th>
                    <th className="p-3">DREN de Rattachement</th>
                    <th className="p-3">Visibilité Régionale</th>
                    <th className="p-3">Gestion Personnel & Écoles</th>
                    <th className="p-3">Accès Autres Régions</th>
                    <th className="p-3 text-right">Statut Juridique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SigeaOrganigrammeGovernanceService.REGIONS_OFFICIELLES.map((reg) => (
                    <tr key={reg} className="hover:bg-slate-50/80 transition">
                      <td className="p-3 font-bold text-slate-900 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{reg}</span>
                      </td>
                      <td className="p-3 text-slate-600">
                        Direction Régionale de l'Éducation Nationale ({reg})
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold text-[10px] border border-emerald-200">
                          {reg} uniquement
                        </span>
                      </td>
                      <td className="p-3 text-slate-700 font-medium">
                        Personnel local & Établissements de {reg}
                      </td>
                      <td className="p-3">
                        <span className="flex items-center gap-1 text-rose-700 font-bold text-[10px]">
                          <Lock className="w-3 h-3" />
                          Strictement Verrouillé
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black">
                          CONFORME DÉCRET 2021-349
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

      {/* ONGLET 2 : REMONTÉE DES DONNÉES (BAS VERS HAUT) */}
      {activeSubTab === 'REMONTEE_DONNEES' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4 text-blue-600" />
                  Règles de Remontée Ascendante des Données Terrain (Bas vers Haut)
                </h3>
                <p className="text-xs text-slate-500">
                  Définition des étapes obligatoires par lesquelles les informations scolaires et administratives doivent transiter.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {regles.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3 hover:border-blue-300 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                          {r.id}
                        </span>
                        <span className="text-xs font-black text-slate-900">{r.libelle}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Délai max de transmission : {r.delaiTransmissionHeures}h · Visa électronique {r.visaElectroniqueRequis ? 'Obligatoire' : 'Facultatif'}
                      </p>
                    </div>

                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 shrink-0">
                      Circuit Actif & Bloquant
                    </span>
                  </div>

                  {/* Visualisation séquentielle de la chaîne de remontée */}
                  <div className="flex flex-wrap items-center gap-2 py-2">
                    {r.jalonsObligatoires.map((jalonNiveau, idx) => {
                      const nivInfo = niveaux.find((n) => n.niveau === jalonNiveau);
                      const isLast = idx === r.jalonsObligatoires.length - 1;
                      return (
                        <React.Fragment key={jalonNiveau}>
                          <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs text-center shrink-0 min-w-[140px]">
                            <span className="text-[10px] font-black text-blue-700 block">
                              Échelon {idx + 1} (Niv {jalonNiveau})
                            </span>
                            <span className="text-xs font-bold text-slate-900 block truncate">
                              {nivInfo ? nivInfo.libelle : `Niveau ${jalonNiveau}`}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono block mt-0.5">
                              {idx === 0 ? 'Origine Saisie' : isLast ? 'Destination Finale' : 'Visa Hiérarchique'}
                            </span>
                          </div>
                          {!isLast && (
                            <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : ORDRES & DIRECTIVES DU SUPÉRIEUR VERS SUBORDONNÉ */}
      {activeSubTab === 'ORDRES_DESCENDANTS' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ArrowDownRight className="w-4 h-4 text-amber-600" />
                  Ordres, Circulaires & Directives Descendants (Haut vers Bas)
                </h3>
                <p className="text-xs text-slate-500">
                  Chaque subordonné a l'obligation stricte d'exécuter les ordres transmis par son supérieur hiérarchique avec accusé de réception et traçabilité.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowNewOrdreModal(true)}
                className="px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Émettre Ordre ou Circulaire</span>
              </button>
            </div>

            <div className="space-y-3">
              {ordres.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                          {ord.referenceOrdre}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {ord.typeOrdre.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          Priorité {ord.priorite}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-900 mt-1">{ord.titre}</h4>
                      <p className="text-xs text-slate-600 mt-0.5">{ord.instructions}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                        ord.statutExecution === 'EXECUTE_CONFORME' ? 'bg-emerald-100 text-emerald-800' :
                        ord.statutExecution === 'EN_COURS_EXECUTION' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {ord.statutExecution.replace(/_/g, ' ')}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-1">
                        Délai limite : {new Date(ord.delaiLimite).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-2 border border-slate-100">
                    <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-600 gap-2">
                      <span><strong>Émetteur :</strong> {ord.emetteurNom} ({ord.emetteurRole})</span>
                      <span><strong>Zone Cible :</strong> {ord.destinataireRegion}</span>
                      <span><strong>Accusés de Réception ({ord.accuseReceptionPar.length}) :</strong> {ord.accuseReceptionPar.join(', ') || 'Aucun'}</span>
                    </div>

                    {ord.justificatifExecution && (
                      <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-lg text-emerald-900 text-xs font-medium">
                        <strong>Preuve d'exécution fournie par le subordonné :</strong> {ord.justificatifExecution}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAccuserReception(ord.id)}
                        className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold text-xs transition cursor-pointer"
                      >
                        Accuser Réception
                      </button>

                      {ord.statutExecution !== 'EXECUTE_CONFORME' && (
                        <button
                          type="button"
                          onClick={() => handleExecuterOrdre(ord.id)}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Soumettre Preuve d'Exécution</span>
                        </button>
                      )}
                    </div>

                    {executingOrdreId === ord.id && (
                      <div className="mt-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-emerald-300 dark:border-emerald-700 space-y-2">
                        <label className="block text-[11px] font-bold text-slate-800 dark:text-slate-100">
                          Compte-rendu ou référence officielle de la preuve d&apos;exécution :
                        </label>
                        <textarea
                          rows={2}
                          value={justificatifInput}
                          onChange={(e) => setJustificatifInput(e.target.value)}
                          placeholder="Ex: Procès-verbal n°2026-045 transmis par la DREN avec accusé..."
                          className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-slate-100"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => { setExecutingOrdreId(null); setJustificatifInput(''); }}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            Annuler
                          </button>
                          <button
                            type="button"
                            disabled={!justificatifInput.trim()}
                            onClick={() => handleConfirmExecuterOrdre(ord.id)}
                            className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            Valider l&apos;Exécution
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 4 : NIVEAUX ORGANIGRAMME & LIGNES HIÉRARCHIQUES */}
      {activeSubTab === 'ORGANIGRAMME_STRUCTURE' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Paramétrage des Niveaux de l'Organigramme Administratif et Technique du MEN
            </h3>
            <div className="space-y-2">
              {niveaux.map((niv) => {
                const aVueNationale = config.niveauxAutorisesVueNationale.includes(niv.niveau);
                return (
                  <div
                    key={niv.code}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-emerald-800 text-white font-black text-xs flex items-center justify-center shrink-0">
                        N{niv.niveau}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900">{niv.libelle}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          Code : {niv.code} · Tutelle : {niv.tutelleDirecteCode} · Échelon : {niv.typeEchelon}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleNiveauVueNationale(niv.niveau)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                          aVueNationale
                            ? 'bg-blue-100 text-blue-900 border-blue-300'
                            : 'bg-white text-slate-600 border-slate-300'
                        }`}
                        title="Bascule droit d'accès consolidé à toutes les régions"
                      >
                        {aVueNationale ? 'Vue Nationale (8 Régions)' : 'Vue Régionale Restreinte'}
                      </button>

                      <span className="text-[10px] font-mono text-slate-400">
                        Délai ordre : {niv.delaiExecutionOrdresJours}j
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 5 : SIMULATEUR D'ÉTANCHÉITÉ TERRITORIALE */}
      {activeSubTab === 'SIMULATEUR_AUDIT' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-700" />
                Simulateur d'Audit en Temps Réel : Cloisonnement & Hiérarchie
              </h3>
              <p className="text-xs text-slate-500">
                Sélectionnez n'importe quel acteur ministériel pour vérifier immédiatement l'application stricte des règles de cloisonnement régional et de la chaîne de commandement.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="text-xs font-bold text-slate-700 shrink-0">
                Tester le Profil Acteur :
              </label>
              <select
                value={simulationUserIndex}
                onChange={(e) => setSimulationUserIndex(Number(e.target.value))}
                className="w-full sm:w-auto flex-1 p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
              >
                {PRESET_USERS.map((u, i) => (
                  <option key={u.id} value={i}>
                    Niv {u.niveau} · {u.prenom} {u.nom} ({u.role}) — {u.structureNom} [{u.region || 'National'}]
                  </option>
                ))}
              </select>
            </div>

            {/* Fiche d'évaluation de l'acteur simulé */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-slate-900">
                    {simUser.prenom} {simUser.nom}
                  </h4>
                  <span className="text-xs text-slate-600 font-mono">
                    Niveau {simUser.niveau} · {simUser.role} · Structure : {simUser.structureNom}
                  </span>
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-black ${
                  simPeutVoirTout ? 'bg-blue-100 text-blue-900' : 'bg-amber-100 text-amber-900'
                }`}>
                  {simPeutVoirTout ? 'PORTÉE NATIONALE TOTALE' : `PORTÉE RÉGIONALE STRICTE : ${simUser.region || 'Niamey'}`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                  <span className="font-bold text-slate-800 block">Visibilité Données & Établissements :</span>
                  {simPeutVoirTout ? (
                    <p className="text-emerald-700 font-medium">
                      Accès autorisé aux 8 régions du Niger (consolidation nationale complète). L'acteur peut filtrer et auditer toutes les directions régionales.
                    </p>
                  ) : (
                    <p className="text-amber-800 font-medium">
                      Accès strictement circonscrit à la région de <strong>{simUser.region || 'Niamey'}</strong>. Toute tentative de lecture ou modification de données d'une autre région est bloquée.
                    </p>
                  )}
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                  <span className="font-bold text-slate-800 block">Chaîne de Commandement & Ordres :</span>
                  <p className="text-slate-700 font-medium">
                    {simUser.niveau && simUser.niveau <= 8
                      ? 'Régalien / Supérieur : Habilité à émettre des ordres et circulaires ministériels et à viser les remontées globales.'
                      : 'Subordonné / Territorial : Obligation stricte de remonter les données à sa tutelle directe et d\'exécuter les ordres reçus.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Émission d'Ordre Hiérarchique */}
      {showNewOrdreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 bg-emerald-800 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Send className="w-4 h-4 text-emerald-300" />
                Émission d'un Ordre Hiérarchique / Circulaire
              </h3>
              <button
                type="button"
                onClick={() => setShowNewOrdreModal(false)}
                className="text-white/80 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOrdre} className="p-5 space-y-4 overflow-y-auto text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Référence Officielle de l'Acte</label>
                <input
                  type="text"
                  required
                  value={newOrdreForm.referenceOrdre}
                  onChange={(e) => setNewOrdreForm({ ...newOrdreForm, referenceOrdre: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Titre / Objet de la Directive</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Instruction sur la complétude des audits énergétiques scolaires..."
                  value={newOrdreForm.titre}
                  onChange={(e) => setNewOrdreForm({ ...newOrdreForm, titre: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région Cible</label>
                  <select
                    value={newOrdreForm.destinataireRegion}
                    onChange={(e) => setNewOrdreForm({ ...newOrdreForm, destinataireRegion: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl"
                  >
                    <option value="National">National (Toutes les 8 Régions)</option>
                    {SigeaOrganigrammeGovernanceService.REGIONS_OFFICIELLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Délai d'Exécution</label>
                  <select
                    value={newOrdreForm.delaiJours}
                    onChange={(e) => setNewOrdreForm({ ...newOrdreForm, delaiJours: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl"
                  >
                    <option value={2}>Urgent : 48 Heures (2 jours)</option>
                    <option value={7}>Standard : 7 Jours</option>
                    <option value={15}>Campagne : 15 Jours</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Instructions Détaillées & Directives d'Exécution</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Détaillez les obligations du subordonné, les pièces justificatives exigées et les conséquences du non-respect..."
                  value={newOrdreForm.instructions}
                  onChange={(e) => setNewOrdreForm({ ...newOrdreForm, instructions: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewOrdreModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Transmettre Directive</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
