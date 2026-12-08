/**
 * SIGEA-MEN Niger - Module Master Data Management & Gouvernance de la Donnée
 * Titre IX & Règle Fondamentale 1.6 : « Il n'y a pas de doublons. »
 * Règle 1 : « Une information ne peut être modifiée que par son créateur. »
 * Règle 2 : « Il peut déléguer l'autorisation de modification ou de validation à son équipe. »
 */

import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  GitMerge, 
  ShieldCheck, 
  Layers, 
  RefreshCw, 
  FileCheck, 
  TrendingUp, 
  X,
  Key,
  Network,
  Users,
  Lock,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Award
} from 'lucide-react';
import { MDMEngine, DoublonCandidat } from '../../services/mdmEngine';
import { SIGEAUser, MDMEntityMeta, DelegationAutorisation } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { DeduplicationEngine, ConflitDoublon, VerificationDoublonResultat } from '../../services/deduplicationEngine';
import { DelegationEngine } from '../../services/delegationEngine';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { AntiDoublonModal } from '../common/AntiDoublonModal';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleMDMProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  activeSubModule?: string;
}

export const ModuleMDM: React.FC<ModuleMDMProps> = ({ 
  currentUser,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal,
  activeSubModule
}) => {
  const [activeTab, setActiveTab] = useState<'ENTITIES' | 'DUPLICATES' | 'QUALITY_RULES' | 'DELEGATIONS' | 'SIMULATOR'>('ENTITIES');
  const [entities] = useState<MDMEntityMeta[]>(MDMEngine.getEntitesMaitres());
  const [doublons, setDoublons] = useState<DoublonCandidat[]>(MDMEngine.getDoublonsCandidats());
  const [searchEntity, setSearchEntity] = useState('');
  const [selectedDoublon, setSelectedDoublon] = useState<DoublonCandidat | null>(null);
  const [resolving, setResolving] = useState(false);

  // Simulateur Anti-Doublon temps réel
  const [simType, setSimType] = useState<
    | 'REF_ELEVE'
    | 'REF_AGENT'
    | 'REF_ETABLISSEMENT'
    | 'CONVENTION_PTF'
    | 'FICHE_ACTIVITE'
    | 'DOSSIER_INTERMINISTERIEL'
    | 'EPORTAIL_CAMOS'
  >('REF_ELEVE');
  const [simNom, setSimNom] = useState('Salifou Ousmane');
  const [simIdentifiant, setSimIdentifiant] = useState('NER-2016-001844');
  const [simBirthDate, setSimBirthDate] = useState('2016-01-05');
  const [simMother, setSimMother] = useState('Hadiza');
  const [simResult, setSimResult] = useState<VerificationDoublonResultat | null>(null);
  const [simTested, setSimTested] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const globalScores = MDMEngine.getScoreGlobalMDM();
  const allDelegations: DelegationAutorisation[] = DelegationEngine.getToutesDelegations();

  // Synchronisation avec les sous-menus de la barre latérale
  useEffect(() => {
    if (activeSubModule === 'mdm_tables') {
      setActiveTab('ENTITIES');
    } else if (activeSubModule === 'mdm_unicite') {
      setActiveTab('QUALITY_RULES');
    } else if (activeSubModule === 'mdm_doublons') {
      setActiveTab('DUPLICATES');
    }
  }, [activeSubModule]);

  const handleResolveDoublon = async (id: string, action: 'FUSIONNER' | 'REJETER') => {
    setResolving(true);
    MDMEngine.resoudreDoublon(id, action);
    
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: action === 'FUSIONNER' ? 'MDM_FUSION_ENTITE' : 'MDM_REJET_DOUBLON',
      entite: selectedDoublon ? selectedDoublon.entiteCode : 'REF_ELEVE',
      entiteId: id,
      baseLegaleConcernee: 'TJ-LOI-98-12',
      statut: 'SUCCES'
    });

    setDoublons([...MDMEngine.getDoublonsCandidats()]);
    setSelectedDoublon(null);
    setResolving(false);
  };

  const handleTestSimulateur = () => {
    setSimTested(true);
    let resultat: VerificationDoublonResultat;
    
    if (simType === 'REF_ELEVE') {
      resultat = DeduplicationEngine.verifierUnicite('REF_ELEVE', {
        idEleveNational: simIdentifiant,
        nom: simNom.split(' ')[0] || 'Salifou',
        prenom: simNom.split(' ').slice(1).join(' ') || 'Ousmane',
        dateNaissance: simBirthDate,
        nomMere: simMother
      });
    } else if (simType === 'REF_AGENT') {
      resultat = DeduplicationEngine.verifierUnicite('REF_AGENT', {
        matricule: simIdentifiant,
        nom: simNom.split(' ')[0] || 'Seyni',
        prenom: simNom.split(' ').slice(1).join(' ') || 'Aminata'
      });
    } else if (simType === 'REF_ETABLISSEMENT') {
      resultat = DeduplicationEngine.verifierUnicite('REF_ETABLISSEMENT', {
        codeStructure: simIdentifiant,
        nom: simNom
      });
    } else {
      resultat = DeduplicationEngine.verifierUniciteUniverselle(simType, {
        nom: simNom,
        codeProjetConventionPtf: simIdentifiant,
        referenceProtocoleIntermin: simIdentifiant,
        codeStructureUei: simIdentifiant,
        cleUniciteCompositeMdm: simIdentifiant
      });
    }

    setSimResult(resultat);
    if (resultat.estDoublonDetecte) {
      setIsModalOpen(true);
    }
  };

  const filteredEntities = entities.filter(e => 
    e.nom.toLowerCase().includes(searchEntity.toLowerCase()) || 
    e.code.toLowerCase().includes(searchEntity.toLowerCase()) ||
    e.proprietaire.toLowerCase().includes(searchEntity.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Barre d'Interconnexion des Modules & Acteurs */}
      <ModuleInterconnectionBar
        currentModuleId="MDM"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        onOpenDelegationModal={onOpenDelegationModal}
        onOpenInterconnectionModal={onOpenInterconnectionModal}
      />

      {/* Header MDM */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Titre IX.1 & Règle Fondamentale 1.6
              </span>
              <span className="text-xs font-semibold text-slate-500">
                28 Entités Maîtres Référentielles & Unicité Républicaine
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Master Data Management & Qualité Souveraine de l'Information
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Principe républicain intangible : <strong>« Il n'y a pas de doublons. »</strong> Toute information saisie est soumise à la vérification phonétique et matriculaire. Seul son <strong>créateur d'origine</strong> est habilité à la modifier, avec possibilité de <strong>délégation formelle</strong> à son équipe.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-slate-400">Score Global MDM</div>
              <div className="text-2xl font-black text-emerald-800 tabular-nums">{globalScores.score}%</div>
              <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                {globalScores.empreintesIndexees ?? 0} empreintes · {globalScores.doublonsBloquesSession ?? 0} doublon(s) bloqués
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Quality Thresholds Matrix (Annexe N) */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between font-semibold">
              <span className="text-slate-600">Complétude Requise (≥95%)</span>
              <span className="font-bold text-emerald-700">{globalScores.completude}%</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${globalScores.completude}%` }}></div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between font-semibold">
              <span className="text-slate-600">Exactitude Requise (≥98%)</span>
              <span className="font-bold text-emerald-700">{globalScores.exactitude}%</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${globalScores.exactitude}%` }}></div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between font-semibold">
              <span className="text-slate-600">Unicité Absolue (100% Zéro Doublon)</span>
              <span className="font-bold text-emerald-700">{globalScores.unicite}%</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${globalScores.unicite}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab('ENTITIES')}
          className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'ENTITIES'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Les 28 Tables Maîtres ({entities.length})
        </button>

        <button
          onClick={() => setActiveTab('DUPLICATES')}
          className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'DUPLICATES'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          Détection de Doublons ({doublons.filter(d => d.statut !== 'FUSIONNE').length} actifs)
        </button>

        <button
          onClick={() => setActiveTab('SIMULATOR')}
          className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'SIMULATOR'
              ? 'bg-white border-t border-x border-slate-200 text-amber-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
          Testeur Zéro Doublon Temps Réel
        </button>

        <button
          onClick={() => setActiveTab('DELEGATIONS')}
          className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'DELEGATIONS'
              ? 'bg-white border-t border-x border-slate-200 text-blue-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Key className="w-3.5 h-3.5 text-blue-600" />
          Paternité & Délégations d'Équipe ({allDelegations.length})
        </button>

        <button
          onClick={() => setActiveTab('QUALITY_RULES')}
          className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'QUALITY_RULES'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Règles de Qualité (Annexe N)
        </button>
      </div>

      {/* TAB 1: 28 TABLES MAITRES */}
      {activeTab === 'ENTITIES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Filtrer parmi les 28 entités maîtres..."
                value={searchEntity}
                onChange={(e) => setSearchEntity(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Affichage de {filteredEntities.length} sur 28 tables
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Code Entité</th>
                  <th className="py-2.5 px-3">Désignation</th>
                  <th className="py-2.5 px-3">Clé Unique</th>
                  <th className="py-2.5 px-3">Data Steward (Propriétaire)</th>
                  <th className="py-2.5 px-3 text-right">Enregistrements</th>
                  <th className="py-2.5 px-3 text-right">Qualité</th>
                  <th className="py-2.5 px-3 text-center">Doublons</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredEntities.map((ent) => (
                  <tr key={ent.code} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-slate-900">
                      {ent.code}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 font-semibold">{ent.nom}</td>
                    <td className="py-2.5 px-3 font-mono text-[10px] text-emerald-800 bg-emerald-50/50 px-1 py-0.5 rounded inline-block my-1 border border-emerald-100">
                      {ent.identifiantUnique}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                        {ent.proprietaire}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-900">
                      {ent.totalRecords.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-bold text-emerald-700">
                      {ent.qualiteScore}%
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {ent.doublonsDetectes > 0 ? (
                        <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {ent.doublonsDetectes}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">0</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DETECTEUR DE DOUBLONS & FUSION */}
      {activeTab === 'DUPLICATES' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              File d'Arbitrage des Doublons Détectés (WF_DETECTION_DOUBLON)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Algorithmes de détection automatique : exactitude matriculaire, phonétique multilingue (Hausa/Zarma/Kanuri/Français), date de naissance et coordonnées GPS d'établissement.
            </p>

            <div className="space-y-3">
              {doublons.map((dbl) => (
                <div 
                  key={dbl.id}
                  className={`p-4 rounded-lg border transition-all ${
                    dbl.statut === 'FUSIONNE' 
                      ? 'bg-slate-50/60 border-slate-200 opacity-60' 
                      : 'bg-white border-amber-200 shadow-xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                          {dbl.entiteCode}
                        </span>
                        <span className="text-xs font-bold text-slate-800">
                          Similarité : {dbl.tauxSimilarite}% ({dbl.typeDetection})
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          dbl.statut === 'FUSIONNE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {dbl.statut}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs">
                        <div className="p-2 bg-slate-50 rounded border border-slate-200">
                          <div className="text-[10px] text-slate-500 font-mono">Fiche Maîtresse (Cible) :</div>
                          <div className="font-bold text-slate-900">{dbl.nom1}</div>
                          <div className="text-[11px] font-mono text-slate-500">{dbl.identifiant1}</div>
                        </div>
                        <div className="p-2 bg-amber-50/50 rounded border border-amber-200">
                          <div className="text-[10px] text-amber-700 font-mono">Doublon Candidat (Source) :</div>
                          <div className="font-bold text-slate-900">{dbl.nom2}</div>
                          <div className="text-[11px] font-mono text-slate-500">{dbl.identifiant2}</div>
                        </div>
                      </div>
                    </div>

                    {dbl.statut !== 'FUSIONNE' && (
                      <div className="flex sm:flex-col gap-2 shrink-0">
                        <button
                          onClick={() => handleResolveDoublon(dbl.id, 'FUSIONNER')}
                          disabled={resolving}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <GitMerge className="w-3.5 h-3.5" />
                          Fusionner
                        </button>
                        <button
                          onClick={() => handleResolveDoublon(dbl.id, 'REJETER')}
                          disabled={resolving}
                          className="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded text-xs font-medium transition-colors cursor-pointer"
                        >
                          Rejeter
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SIMULATEUR TEMPS REEL ANTI-DOUBLONS */}
      {activeTab === 'SIMULATOR' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded inline-flex border border-amber-200 mb-2">
              <ShieldAlert className="w-4 h-4" />
              Contrôle Anti-Doublon Temps Réel (Règle Absolue Zéro Doublon)
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Testeur Instantané de Collision Référentielle & Détection Phonétique
            </h3>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Chaque formulaire de création ou de modification dans le SIGEA (Élève, Enseignant, École, Texte juridique) interroge le moteur de déduplication avant persistance. Testez ici une saisie pour vérifier le blocage immédiat et l'alerte d'arbitrage.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4 bg-slate-50 p-5 rounded-xl border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Données de saisie à tester</h4>
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Entité Maîtresse / Domaine Universel</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'REF_ELEVE', label: 'Élève', nom: 'Salifou Ousmane', ref: 'NER-2016-001844' },
                    { id: 'REF_AGENT', label: 'Enseignant', nom: 'Seyni Aminata', ref: 'ENS-99412' },
                    { id: 'REF_ETABLISSEMENT', label: 'Établissement', nom: 'École Primaire Château 1', ref: 'STR-ETAB-EP-CHATEAU1' },
                    { id: 'CONVENTION_PTF', label: 'Convention PTF', nom: 'Programme FCSE Appui Qualité 2026', ref: 'FCSE-2026-ILD4' },
                    { id: 'FICHE_ACTIVITE', label: 'Fiche Activité', nom: 'Déploiement Kits Rentrée DREN Niamey', ref: 'ACT-MEN-2026-01' },
                    { id: 'DOSSIER_INTERMINISTERIEL', label: 'Interministériel', nom: 'Passerelle RSF Solde MEN-MFIN', ref: 'PASS-MFIN-2026-01' },
                    { id: 'EPORTAIL_CAMOS', label: 'e-Portail CAMOS', nom: 'Bordereau T4 MJCAS Villes & Jeunes', ref: 'BORD-CAMOS-2026-T4' }
                  ].map((dom) => (
                    <button
                      key={dom.id}
                      type="button"
                      onClick={() => {
                        setSimType(dom.id as any);
                        setSimNom(dom.nom);
                        setSimIdentifiant(dom.ref);
                      }}
                      className={`py-1.5 px-2 rounded text-[11px] font-bold border cursor-pointer ${
                        simType === dom.id ? 'bg-emerald-700 text-white border-emerald-800' : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {dom.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nom / Libellé Complet</label>
                <input
                  type="text"
                  value={simNom}
                  onChange={(e) => setSimNom(e.target.value)}
                  className="w-full text-xs p-2 rounded border border-slate-300 bg-white"
                  placeholder="Ex: Salifou Ousmane, Seyni Aminata..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Identifiant Unique (Matricule / Clé UEI / ID Élève)</label>
                <input
                  type="text"
                  value={simIdentifiant}
                  onChange={(e) => setSimIdentifiant(e.target.value)}
                  className="w-full text-xs p-2 rounded border border-slate-300 bg-white font-mono"
                  placeholder="Ex: NER-2016-001844 ou ENS-99412"
                />
              </div>

              {simType === 'REF_ELEVE' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Date Naissance</label>
                    <input
                      type="date"
                      value={simBirthDate}
                      onChange={(e) => setSimBirthDate(e.target.value)}
                      className="w-full text-xs p-2 rounded border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Prénom Mère</label>
                    <input
                      type="text"
                      value={simMother}
                      onChange={(e) => setSimMother(e.target.value)}
                      className="w-full text-xs p-2 rounded border border-slate-300 bg-white"
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleTestSimulateur}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Lancer le Contrôle Anti-Doublon MDM
              </button>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Résultat du contrôle d'intégrité</h4>

              {!simTested || !simResult ? (
                <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 space-y-2">
                  <ShieldCheck className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs font-medium">Cliquez sur « Lancer le Contrôle » pour tester l'unicité</p>
                </div>
              ) : simResult.estDoublonDetecte && simResult.conflit ? (
                <div className="p-5 bg-rose-50 border border-rose-200 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                    <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                    BLOCAGE RÉGALIEN : DOUBLON CONFIRMÉ ({simResult.conflit.tauxSimilarite}%)
                  </div>
                  <p className="text-xs text-rose-700">
                    {simResult.conflit.motifRefus}
                  </p>
                  <div className="p-3 bg-white rounded border border-rose-200 text-xs space-y-1">
                    <div className="text-[10px] text-slate-500 uppercase font-mono">Fiche Maîtresse Existante :</div>
                    <div className="font-bold text-slate-900">{simResult.conflit.nomComplet}</div>
                    <div className="text-[11px] font-mono text-slate-600">ID: {simResult.conflit.identifiantPrincipal}</div>
                    <div className="text-[10px] text-slate-500">Lieu: {simResult.conflit.structureOuLieu}</div>
                    <div className="text-[10px] text-slate-500 font-medium">Type collision: {simResult.conflit.typeCollision}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="w-full py-2 bg-rose-700 hover:bg-rose-800 text-white rounded text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Voir la boîte de dialogue d'arbitrage
                  </button>
                </div>
              ) : (
                <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    VALIDATION CONFORME : ZÉRO DOUBLON DÉTECTÉ
                  </div>
                  <p className="text-xs text-emerald-700">
                    Aucune collision trouvée dans la base nationale. L'enregistrement respecte la règle d'unicité absolue et peut être persisté sous la paternité de l'utilisateur actif.
                  </p>
                </div>
              )}

              {/* Règle républicaine */}
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl text-xs space-y-1.5">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  Règle Républicaine Titre IX.1.1
                </div>
                <p className="text-amber-800 text-[11px] leading-relaxed">
                  L'inscription d'un élève ou agent en doublon constitue une faute administrative. Toute tentative de saisie avec le même identifiant ou une forte proximité phonétique est systématiquement interceptée avant enregistrement.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PATERNITE ET DELEGATIONS D'EQUIPE */}
      {activeTab === 'DELEGATIONS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded inline-flex border border-blue-200 mb-2">
                <Key className="w-4 h-4 text-blue-600" />
                Paternité Souveraine & Gouvernance d'Équipe (Titre II)
              </div>
              <h3 className="text-base font-bold text-slate-900">
                « Une information ne peut être modifiée que par son créateur. Mais il peut déléguer l'autorisation de modification ou de validation à son équipe. »
              </h3>
            </div>

            {onOpenDelegationModal && (
              <button
                type="button"
                onClick={onOpenDelegationModal}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer shadow-xs transition-colors"
              >
                <Key className="w-4 h-4" />
                Gérer les délégations formelles
              </button>
            )}
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Délégations Actives & Chaîne de Responsabilité ({allDelegations.length})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allDelegations.map((dlg: DelegationAutorisation) => (
                <div key={dlg.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {dlg.baseLegale}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      dlg.typePouvoir === 'VALIDATION' 
                        ? 'bg-purple-100 text-purple-800' 
                        : dlg.typePouvoir === 'COMPLETE' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-blue-100 text-blue-800'
                    }`}>
                      Pouvoir : {dlg.typePouvoir}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2 bg-white rounded border border-slate-200">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">Mandant (Créateur)</div>
                      <div className="font-bold text-slate-900">{dlg.createurNom}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{dlg.createurRole}</div>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-200">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">Mandataire (Délégué)</div>
                      <div className="font-bold text-slate-900">{dlg.delegataireNom}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{dlg.delegataireRole}</div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <div>Périmètre : <strong className="text-slate-900">{dlg.perimetre}</strong></div>
                    <div>Motif : <span className="italic">{dlg.motif}</span></div>
                    <div className="text-[11px] text-slate-400">
                      Validité : du {dlg.dateDebut.slice(0, 10)} au {dlg.dateFin ? dlg.dateFin.slice(0, 10) : 'Indéterminée'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: REGLES DE QUALITE */}
      {activeTab === 'QUALITY_RULES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">
            Matrice Contractuelle des Règles de Qualité des Données (Annexe N)
          </h3>
          <p className="text-xs text-slate-500">
            Seuils impératifs de recette technique et de non-contentieux du SIGEA-MEN Version 5.0.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {[
              { entite: 'REF_ELEVE', regle: 'Complétude des dossiers (état civil, tuteur)', seuil: '≥ 95%', statut: '96.8% (Conforme)' },
              { entite: 'REF_ELEVE', regle: 'Unicité de l\'Identifiant National Éducation (Zéro Doublon)', seuil: '100%', statut: '100% (Conforme)' },
              { entite: 'REF_ENSEIGNANT', regle: 'Complétude du profil et affectation structure', seuil: '≥ 98%', statut: '99.0% (Conforme)' },
              { entite: 'REF_ENSEIGNANT', regle: 'Unicité Matricule Fonction Publique / Contractuel', seuil: '100%', statut: '100% (Conforme)' },
              { entite: 'REF_ETABLISSEMENT', regle: 'Coordonnées GPS valides et géolocalisées', seuil: '100%', statut: '100% (Conforme)' },
              { entite: 'REF_TEXTE_JURIDIQUE', regle: 'Attribution de la base légale supérieure et opposabilité', seuil: '100%', statut: '100% (Conforme)' },
              { entite: 'REF_CLASSE', regle: 'Effectif cohérent et liste d\'élèves officielle', seuil: '≥ 95%', statut: '97.9% (Conforme)' },
              { entite: 'AUDIT_LOG', regle: 'Inaltérabilité absolue WORM & hash SHA-256', seuil: '100%', statut: '100% (Conforme)' }
            ].map((rule, idx) => (
              <div key={idx} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100/70 px-1.5 py-0.5 rounded">
                    {rule.entite}
                  </span>
                  <div className="text-xs font-semibold text-slate-900 mt-1">{rule.regle}</div>
                  <div className="text-[11px] text-slate-500">Seuil contractuel: {rule.seuil}</div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
                    {rule.statut}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Anti-Doublon si collision détectée dans le simulateur */}
      {simResult && simResult.conflit && (
        <AntiDoublonModal
          isOpen={isModalOpen}
          conflit={simResult.conflit}
          donneesSaisies={{ nom: simNom, identifiant: simIdentifiant }}
          onClose={() => setIsModalOpen(false)}
          onCorrigerSaisie={() => setIsModalOpen(false)}
          onConsulterExistant={() => {
            setIsModalOpen(false);
            setActiveTab('DUPLICATES');
          }}
        />
      )}
    </div>
  );
};
