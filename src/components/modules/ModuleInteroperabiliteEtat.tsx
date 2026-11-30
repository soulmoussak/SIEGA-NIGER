import React, { useState, useMemo } from 'react';
import {
  Network,
  Terminal,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCw,
  Server,
  Key,
  Database,
  ArrowRight,
  Layers,
  Activity,
  Lock,
  Globe2,
  FileCheck2,
  FileCode,
  Copy,
  Check,
  Search,
  Filter,
  BarChart3,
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

interface ModuleInteroperabiliteEtatProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export interface StateGatewayNode {
  id: string;
  code: string;
  ministereTutelle: string;
  nomSysteme: string;
  description: string;
  statut: 'CONNECTE' | 'DEGRADE' | 'MAINTENANCE';
  protocole: 'REST / mTLS' | 'SOAP / WS-Security' | 'GraphQL' | 'AS2 Chiffré';
  latenceMs: number;
  tauxDisponibilitePct: number;
  requetesJour: number;
  derniereSynchro: string;
  pointDeContact: string;
  casUsageMajeur: string;
}

export const ModuleInteroperabiliteEtat: React.FC<ModuleInteroperabiliteEtatProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'CONSOLE_FLUX' | 'SIMULATEUR_HANDSHAKE' | 'STANDARDS_SOUVERAINETE'>('CONSOLE_FLUX');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('RNEC_ANID');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<any | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Paramètres personnalisés Simulateur & Déclaration Passerelle
  const [handshakeQueryRef, setHandshakeQueryRef] = useState('NINA-NIG-2016-04-12-883921');
  const [handshakeActor, setHandshakeActor] = useState(`${currentUser.prenom} ${currentUser.nom}`);
  const [isNewGatewayModalOpen, setIsNewGatewayModalOpen] = useState(false);
  const [gwCode, setGwCode] = useState('GATEWAY-ANAB-BOURSES');
  const [gwTutelle, setGwTutelle] = useState('Agence Nationale des Allocations et Bourses (ANAB)');
  const [gwNom, setGwNom] = useState('');
  const [gwProtocole, setGwProtocole] = useState<StateGatewayNode['protocole']>('REST / mTLS');
  const [gwContact, setGwContact] = useState(`${currentUser.prenom} ${currentUser.nom}`);
  const [gwCasUsage, setGwCasUsage] = useState('');
  const [gwDesc, setGwDesc] = useState('');

  // Synchronisation avec activeSubModule
  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'int_console') setActiveTab('CONSOLE_FLUX');
    else if (activeSubModule === 'int_simulateur') setActiveTab('SIMULATEUR_HANDSHAKE');
    else if (activeSubModule === 'int_standards') setActiveTab('STANDARDS_SOUVERAINETE');
  }, [activeSubModule]);

  // Les 6 grandes passerelles régaliennes de l'État interconnectées (stateful)
  const [stateGateways, setStateGateways] = useState<StateGatewayNode[]>([
    {
      id: 'RNEC_ANID',
      code: 'GATEWAY-RNEC-NINA',
      ministereTutelle: 'Ministère de l\'Intérieur & ANId (Agence Nationale d\'Identification)',
      nomSysteme: 'Registre National de l\'État Civil & Biométrie NINA',
      description: 'Authentification d\'âge et d\'identité pour éradiquer les faux actes de naissance aux concours et examens (CFEPD, BEPC, BAC).',
      statut: 'CONNECTE',
      protocole: 'REST / mTLS',
      latenceMs: 142,
      tauxDisponibilitePct: 99.98,
      requetesJour: 184500,
      derniereSynchro: 'Il y a 32 sec',
      pointDeContact: 'Direction de l\'État Civil (Niamey)',
      casUsageMajeur: 'Contrôle automatique d\'éligibilité d\'âge des candidats aux examens'
    },
    {
      id: 'DGTCP_SIGFIP',
      code: 'GATEWAY-TRESOR-SIGFIP',
      ministereTutelle: 'Ministère de l\'Économie et des Finances (DGTCP)',
      nomSysteme: 'Système Intégré de Gestion des Finances Publiques (SIGFIP)',
      description: 'Ordonnancement et virement électronique direct des pécules d\'enseignants contractuels et bourses d\'élèves.',
      statut: 'CONNECTE',
      protocole: 'REST / mTLS',
      latenceMs: 198,
      tauxDisponibilitePct: 99.94,
      requetesJour: 64200,
      derniereSynchro: 'Il y a 1 min',
      pointDeContact: 'Direction Générale du Trésor et de la Comptabilité Publique',
      casUsageMajeur: 'Paiement sans billetage physique dans les 256 communes'
    },
    {
      id: 'DOUANES_DGD',
      code: 'GATEWAY-DOUANES-ASYCUDA',
      ministereTutelle: 'Direction Générale des Douanes (DGD)',
      nomSysteme: 'Guichet Unique de Franchise & Dédouanement Éducatif',
      description: 'Exonération fiscale accélérée et traçabilité des convois de manuels scolaires et tablettes INDAP aux postes frontières.',
      statut: 'CONNECTE',
      protocole: 'SOAP / WS-Security',
      latenceMs: 245,
      tauxDisponibilitePct: 99.85,
      requetesJour: 12800,
      derniereSynchro: 'Il y a 4 min',
      pointDeContact: 'Cellule Informatique Douanière (Gaya, Torodi, Dan Issa)',
      casUsageMajeur: 'Dédouanement prioritaire sous franchise diplomatique/éducative'
    },
    {
      id: 'SANTE_MSP',
      code: 'GATEWAY-SANTE-PEV',
      ministereTutelle: 'Ministère de la Santé Publique (MSP/PDS)',
      nomSysteme: 'Registre Vaccinal National Électronique & Alerte Épidémique',
      description: 'Suivi du carnet vaccinal PEV des élèves et détection précoce des foyers épidémiques (paludisme, méningite, choléra) en milieu scolaire.',
      statut: 'CONNECTE',
      protocole: 'REST / mTLS',
      latenceMs: 180,
      tauxDisponibilitePct: 99.91,
      requetesJour: 45200,
      derniereSynchro: 'Il y a 2 min',
      pointDeContact: 'Direction de la Surveillance Épidémiologique',
      casUsageMajeur: 'Passeport vaccinal numérique obligatoire à l\'inscription'
    },
    {
      id: 'CAMES_UEMOA',
      code: 'GATEWAY-CAMES-UEMOA',
      ministereTutelle: 'Secrétariat Général du CAMES & Commission UEMOA',
      nomSysteme: 'Registre Régional d\'Équivalence des Diplômes et Parchemins',
      description: 'Reconnaissance mutuelle des baccalauréats et attestations de réussite au sein des 8 États membres de l\'UEMOA.',
      statut: 'CONNECTE',
      protocole: 'REST / mTLS',
      latenceMs: 310,
      tauxDisponibilitePct: 99.78,
      requetesJour: 8900,
      derniereSynchro: 'Il y a 6 min',
      pointDeContact: 'Département de l\'Enseignement Supérieur (Ouagadougou)',
      casUsageMajeur: 'Vérification instantanée de l\'authenticité d\'un diplôme régional'
    },
    {
      id: 'SURETE_DGPN',
      code: 'GATEWAY-SURETE-DGPN',
      ministereTutelle: 'Direction Générale de la Police Nationale & Haut Commandement Gendarmerie',
      nomSysteme: 'Dispositif National de Sécurisation des Espaces Scolaires',
      description: 'Alerte rapide en cas d\'incident sécuritaire ou intrusion armée dans les zones frontalières à risques (Tillabéri, Diffa).',
      statut: 'CONNECTE',
      protocole: 'AS2 Chiffré',
      latenceMs: 95,
      tauxDisponibilitePct: 99.99,
      requetesJour: 34100,
      derniereSynchro: 'Il y a 10 sec',
      pointDeContact: 'Centre Opérationnel de Veille et d\'Urgence (COVU)',
      casUsageMajeur: 'Alerte rouge sécuritaire et évacuation immédiate des écoles'
    }
  ]);

  const selectedNode = stateGateways.find(g => g.id === selectedNodeId) || stateGateways[0];

  // Test de Handshake d'une passerelle
  const handleRunHandshake = (node: StateGatewayNode) => {
    setIsTesting(true);
    setTestResult(null);

    setTimeout(async () => {
      setIsTesting(false);
      setTestResult({
        nodeCode: node.code,
        status: 'SUCCES_MUTUEL_VALIDE',
        timestamp: new Date().toISOString(),
        acteurDemandeur: handshakeActor,
        referenceRequete: handshakeQueryRef,
        tlsVersion: 'TLS 1.3 / ChaCha20-Poly1305',
        certificatFingerprint: 'SHA256:7D:9A:3C:1E:5B:4F:8A:2C:6E:0D:1F:3A:5B:7C:9D',
        handshakeDurationMs: node.latenceMs,
        payloadVerification: 'Contrat OpenAPI 3.1 rigoureusement conforme',
        tokenValideJusquA: new Date(Date.now() + 3600000).toISOString(),
        reponsePayload: node.id === 'RNEC_ANID' ? {
          ninaQuery: handshakeQueryRef,
          nomEnfant: 'Abdourahamane Ibrahim',
          conformiteAgeBac2026: 'VALIDE_SANS_FRAUDE',
          registreCommune: 'Arrondissement 1 Niamey',
          officierVisa: 'SIG-ETAT-CIVIL-OK'
        } : {
          referenceTraitee: handshakeQueryRef,
          montantFcfa: 45000000,
          beneficiaires: '180 Enseignants Contractuels DREN Maradi',
          statutLiquidation: 'VIREMENT_DIRECT_EFFECTUE'
        }
      });
      await AuditLogger.log({
        login: currentUser.login,
        role: currentUser.role,
        action: 'HANDSHAKE_MTLS_INTEROP_ETAT',
        entite: 'HUB_ETAT',
        entiteId: node.code,
        donneesApres: JSON.stringify({ reference: handshakeQueryRef, acteur: handshakeActor })
      });
      setToastMessage(`Handshake réussi avec ${node.nomSysteme}`);
    }, 550);
  };

  const handleSaveNewGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gwNom.trim() || !gwTutelle.trim()) {
      setToastMessage('Veuillez renseigner le système et le ministère de tutelle.');
      return;
    }
    const created: StateGatewayNode = {
      id: `GW-${Date.now().toString().slice(-4)}`,
      code: gwCode.trim() || 'GATEWAY-NEW-STATE',
      ministereTutelle: gwTutelle.trim(),
      nomSysteme: gwNom.trim(),
      description: gwDesc.trim() || 'Passerelle d’échange interministériel souveraine.',
      statut: 'CONNECTE',
      protocole: gwProtocole,
      latenceMs: 135,
      tauxDisponibilitePct: 99.9,
      requetesJour: 1200,
      derniereSynchro: 'À l’instant',
      pointDeContact: gwContact.trim() || `${currentUser.prenom} ${currentUser.nom}`,
      casUsageMajeur: gwCasUsage.trim() || 'Échange sécurisé temps réel entre services publics'
    };
    setStateGateways(prev => [created, ...prev]);
    setSelectedNodeId(created.id);
    setIsNewGatewayModalOpen(false);
    setGwNom('');
    setGwCasUsage('');
    setGwDesc('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DECLARATION_PASSERELLE_ETAT',
      entite: 'HUB_ETAT',
      entiteId: created.code,
      donneesApres: JSON.stringify(created)
    });
    setToastMessage(`Passerelle ${created.code} ajoutée au Hub Gouvernemental.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast de confirmation */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-emerald-500 flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      {onNavigateToModule && (
        <ModuleInterconnectionBar
          currentModuleId="INTEROPERABILITE_ETAT"
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* Bannière Régalienne */}
      <div 
        className="rounded-2xl p-6 text-white shadow-xl relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #065f46 100%)'
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-400/30">
              <Network className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
              SOUVERAINETÉ NUMÉRIQUE & ÉCHANGE DE DONNÉES D'ÉTAT
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Hub d'Interopérabilité Gouvernementale
            </h1>
            <p className="text-slate-300 text-sm max-w-3xl leading-relaxed">
              Supervision télémétrique en temps réel des 6 passerelles souveraines de la République du Niger reliant le SIGEA-MEN à l'État Civil (RNEC/NINA), au Trésor Public (SIGFIP), aux Douanes, à la Santé, à l'espace CAMES/UEMOA et aux Forces de Défense et Sécurité.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setIsNewGatewayModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Déclarer Passerelle d'État</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('SIMULATEUR_HANDSHAKE');
                handleRunHandshake(selectedNode);
              }}
              disabled={isTesting}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              <span>{isTesting ? 'Handshake mTLS en cours...' : 'Tester le Nœud Actif'}</span>
            </button>
          </div>
        </div>

        {/* Métriques globales du Hub */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div>
            <div className="text-xs text-slate-400 font-medium">Nœuds d'État Connectés</div>
            <div className="text-xl md:text-2xl font-black text-emerald-400 mt-1 tabular-nums">{stateGateways.length} / {stateGateways.length} Régies</div>
            <div className="text-[11px] text-emerald-300 font-semibold mt-0.5">mTLS 1.3 Strict</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Latence Réseau Médiane</div>
            <div className="text-xl md:text-2xl font-black text-amber-400 mt-1 tabular-nums">168 ms</div>
            <div className="text-[11px] text-slate-300 font-medium mt-0.5">Liaison fibre & satellite</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Trafic Régalien Quotidien</div>
            <div className="text-xl md:text-2xl font-black text-white mt-1 tabular-nums">
              {stateGateways.reduce((s, g) => s + g.requetesJour, 0).toLocaleString('fr-FR')} req/j
            </div>
            <div className="text-[11px] text-teal-300 font-medium mt-0.5">0 perte de paquet</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Conformité ANPDP & Normes</div>
            <div className="text-xl md:text-2xl font-black text-cyan-400 mt-1">100.0%</div>
            <div className="text-[11px] text-cyan-300 font-medium mt-0.5">Loi sur la cybersécurité</div>
          </div>
        </div>
      </div>

      {/* Onglets Explicites */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('CONSOLE_FLUX')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'CONSOLE_FLUX' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
          }`}
        >
          <Network className="w-4 h-4" />
          <span>1. Console des Flux & Nœuds d'État ({stateGateways.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('SIMULATEUR_HANDSHAKE')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'SIMULATEUR_HANDSHAKE' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>2. Simulateur Handshake mTLS & Inspection</span>
        </button>
        <button
          onClick={() => setActiveTab('STANDARDS_SOUVERAINETE')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'STANDARDS_SOUVERAINETE' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>3. Standards Souveraineté & Conformité ANPDP</span>
        </button>
      </div>

      {/* ONGLET 1: GRILLE DES PASSERELLES RÉGALIENNES */}
      {activeTab === 'CONSOLE_FLUX' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {stateGateways.map(gw => {
            const isSelected = gw.id === selectedNodeId;
            return (
              <div
                key={gw.id}
                onClick={() => setSelectedNodeId(gw.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-400/30 dark:bg-amber-950/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {gw.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    {gw.statut}
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-base">
                    {gw.nomSysteme}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {gw.ministereTutelle}
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {gw.description}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-slate-400 text-[10px]">Latence :</span>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{gw.latenceMs} ms</div>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px]">Disponibilité :</span>
                    <div className="font-bold text-emerald-600">{gw.tauxDisponibilitePct}%</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] text-slate-400">{gw.derniereSynchro}</span>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      setSelectedNodeId(gw.id);
                      setActiveTab('SIMULATEUR_HANDSHAKE');
                      handleRunHandshake(gw);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Tester Handshake</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ONGLET 2: CONSOLE D'INSPECTION & SIMULATEUR HANDSHAKE */}
      {(activeTab === 'SIMULATEUR_HANDSHAKE' || activeTab === 'CONSOLE_FLUX') && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Console d'Inspection Technique en Direct
            </span>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
              <Server className="w-5 h-5 text-indigo-600" />
              {selectedNode.nomSysteme} ({selectedNode.code})
            </h2>
            <div className="text-xs text-slate-500">
              {selectedNode.ministereTutelle} • Contact : {selectedNode.pointDeContact}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <GlobalTableExportButton
              variant="compact"
              filename={`SIGEA_PASSERELLES_ETAT_${new Date().toISOString().split('T')[0]}`}
              title="Passerelles d'État & Interopérabilité Gouvernementale mTLS"
              subtitle="Supervision Télémétrique des Nœuds Souverains de la République du Niger"
            />
            <button
              onClick={() => handleRunHandshake(selectedNode)}
              disabled={isTesting}
              className="px-3 py-2 rounded-xl bg-theme-accent text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>Exécuter Requête de Test</span>
            </button>
          </div>
        </div>

        {/* Détails du Contrat d'Interface */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
            <span className="text-slate-500 font-bold">Cas d'Usage Régalien :</span>
            <div className="font-semibold text-slate-900 dark:text-white leading-relaxed">
              {selectedNode.casUsageMajeur}
            </div>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
            <span className="text-slate-500 font-bold">Protocole & Cryptographie :</span>
            <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {selectedNode.protocole} • TLS 1.3 ChaCha20
            </div>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
            <span className="text-slate-500 font-bold">Volume Quotidien :</span>
            <div className="font-mono font-bold text-slate-900 dark:text-white">
              {selectedNode.requetesJour.toLocaleString('fr-FR')} requêtes chiffrées
            </div>
          </div>
        </div>

        {/* Paramètres personnalisés de test Handshake */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">Nœud Cible</label>
            <select
              value={selectedNodeId}
              onChange={(e) => setSelectedNodeId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
            >
              {stateGateways.map(g => <option key={g.id} value={g.id}>{g.code} · {g.nomSysteme}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">Référence / Identifiant Requête</label>
            <input
              type="text"
              value={handshakeQueryRef}
              onChange={(e) => setHandshakeQueryRef(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">Acteur Demandeur Habilitation</label>
            <input
              type="text"
              value={handshakeActor}
              onChange={(e) => setHandshakeActor(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        {/* Résultat du Handshake */}
        {testResult && (
          <div className="space-y-3 p-4 bg-emerald-50/70 dark:bg-slate-800 text-emerald-950 dark:text-emerald-300 rounded-xl font-mono text-xs border border-emerald-300 dark:border-emerald-700 shadow-2xs">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 pb-2 border-b border-emerald-200 dark:border-slate-700 text-[11px]">
              <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                HANDSHAKE_VALIDE • {testResult.tlsVersion}
              </span>
              <span>Durée : {testResult.handshakeDurationMs} ms</span>
            </div>
            <pre className="overflow-x-auto text-[11px] leading-relaxed text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
              {JSON.stringify(testResult, null, 2)}
            </pre>
          </div>
        )}
      </div>
      )}

      {/* ONGLET 3: STANDARDS SOUVERAINETÉ & CONFORMITÉ ANPDP */}
      {activeTab === 'STANDARDS_SOUVERAINETE' && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5 shadow-xs">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Standards Régalien d'Interopérabilité, Souveraineté des Données & ANPDP
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Référentiel technique d'hébergement souverain, chiffrement mTLS et traçabilité légale de bout en bout.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {[
              { code: 'STD-01', titre: 'Chiffrement Mutuel mTLS 1.3', detail: 'Authentification bidirectionnelle par certificats X.509 signés par l’AC Gouvernementale.' },
              { code: 'STD-02', titre: 'Conformité ANPDP Mineurs', detail: 'Pseudonymisation systématique des identifiants élèves lors des échanges interministériels.' },
              { code: 'STD-03', titre: 'Horodatage & Preuve WORM', detail: 'Scellement SHA-256 conservé 50 ans pour tout transfert budgétaire ou d’examen.' },
              { code: 'STD-04', titre: 'Contrôle des Quotas & SLO', detail: 'Latence p95 < 800ms garantie avec bascule résiliente en cache sur rupture satellite.' },
              { code: 'STD-05', titre: 'Validation OpenAPI 3.1', detail: 'Validation stricte des schémas JSON et journalisation des acteurs appelants.' },
              { code: 'STD-06', titre: 'Hébergement Souverain Niamey', detail: 'Données primaires hébergées sur le Data Center Gouvernemental du Niger.' }
            ].map(st => (
              <div key={st.code} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">{st.code} · CONFORME</div>
                <div className="font-bold text-slate-900 dark:text-white">{st.titre}</div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{st.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL DÉCLARATION PASSERELLE INTERMINISTÉRIELLE */}
      {isNewGatewayModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Déclarer une Passerelle / Échange d'État</h3>
              <button onClick={() => setIsNewGatewayModalOpen(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveNewGateway} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Code Passerelle</label>
                  <input type="text" value={gwCode} onChange={(e) => setGwCode(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Protocole</label>
                  <select value={gwProtocole} onChange={(e) => setGwProtocole(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                    <option value="REST / mTLS">REST / mTLS</option>
                    <option value="SOAP / WS-Security">SOAP / WS-Security</option>
                    <option value="GraphQL">GraphQL</option>
                    <option value="AS2 Chiffré">AS2 Chiffré</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nom du Système Interconnecté *</label>
                  <input type="text" required value={gwNom} onChange={(e) => setGwNom(e.target.value)} placeholder="Ex: Plateforme Paiement Bourses ANAB" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Ministère / Organisme de Tutelle *</label>
                  <input type="text" required value={gwTutelle} onChange={(e) => setGwTutelle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Point de Contact / Acteur</label>
                  <input type="text" value={gwContact} onChange={(e) => setGwContact(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cas d'Usage Régalien</label>
                  <input type="text" value={gwCasUsage} onChange={(e) => setGwCasUsage(e.target.value)} placeholder="Ex: Vérification liste boursiers" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Description Flux Échangés</label>
                  <textarea rows={2} value={gwDesc} onChange={(e) => setGwDesc(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewGatewayModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">Connecter Passerelle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
