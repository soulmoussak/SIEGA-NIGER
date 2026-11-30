import React, { useState, useEffect } from 'react';
import { 
  Network, 
  Terminal, 
  CheckCircle2, 
  Play, 
  Layers, 
  ShieldCheck, 
  Copy, 
  Clock, 
  Database, 
  ArrowRight,
  Code2,
  Lock,
  Zap,
  Globe,
  FileCode,
  FileCheck2,
  Check,
  PlusCircle,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';

interface ModuleInteroperabiliteProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleInteroperabilite: React.FC<ModuleInteroperabiliteProps> = ({ currentUser, activeSubModule }) => {
  const [activeTab, setActiveTab] = useState<'GATEWAY' | 'ETAT_CIVIL' | 'SIGFIP' | 'SWAGGER'>('GATEWAY');
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>('API-MAIRIES');
  const [testResult, setTestResult] = useState<any | null>(null);
  const [isCalling, setIsCalling] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [customPayloadText, setCustomPayloadText] = useState('');
  const [callHistory, setCallHistory] = useState<Array<{ id: string; endpoint: string; method: string; actor: string; time: string; status: string }>>([]);
  const [isNewApiModalOpen, setIsNewApiModalOpen] = useState(false);

  // Formulaire nouveau connecteur
  const [naNom, setNaNom] = useState('');
  const [naEntite, setNaEntite] = useState('');
  const [naPath, setNaPath] = useState('/api/v1/partenaire/synchroniser');
  const [naMethod, setNaMethod] = useState<'POST' | 'GET'>('POST');
  const [naResponsable, setNaResponsable] = useState(`${currentUser.prenom} ${currentUser.nom}`);
  const [naDescription, setNaDescription] = useState('');
  const [naPayloadSample, setNaPayloadSample] = useState('{\n  "codeUei": "UEI-NIA-0003",\n  "reference": "SYNC-2026-01"\n}');

  // Sync activeSubModule with tabs
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'int_gateway') setActiveTab('GATEWAY');
    else if (activeSubModule === 'int_etat_civil') {
      setActiveTab('ETAT_CIVIL');
      setSelectedEndpoint('API-MAIRIES');
    } else if (activeSubModule === 'int_sigfip') {
      setActiveTab('SIGFIP');
      setSelectedEndpoint('API-TRESOR');
    } else if (activeSubModule === 'int_swagger') {
      setActiveTab('SWAGGER');
    }
  }, [activeSubModule]);

  // Les 15 Règles Strictes d'Interfaçage de l'État (Titre IX.4)
  const reglesInterop = [
    { num: 1, titre: 'Protocole REST & JSON', desc: 'Toutes les interfaces exposent une API RESTful avec payloads JSON normalisés.' },
    { num: 2, titre: 'Sécurité TLS 1.3 & mTLS', desc: 'Chiffrement de bout en bout et authentification mutuelle pour inter-ministériel.' },
    { num: 3, titre: 'Authentification OIDC / OAuth 2.0', desc: 'Jetons d\'accès signés RS256 d\'une durée de vie maximale de 3600 secondes.' },
    { num: 4, titre: 'Horodatage & Inaltérabilité WORM', desc: 'Chaque appel et réponse est signé cryptographiquement SHA-256 dans l\'audit log.' },
    { num: 5, titre: 'Spécification OpenAPI 3.1', desc: 'Contrat d\'interface rigide et validé automatiquement par schéma JSON strict.' },
    { num: 6, titre: 'SLO & Performance p95 < 800ms', desc: 'Temps de réponse garanti au 95ème centile pour assurer la fluidité des saisies.' },
    { num: 7, titre: 'Gestion du Rate Limiting', desc: 'Plafond de 1 000 requêtes/minute par service client pour protéger la passerelle.' },
    { num: 8, titre: 'Idempotence des Écritures', desc: 'En-tête X-Idempotency-Key obligatoire sur toute opération de mutation financière.' },
    { num: 9, titre: 'Gestion Sécurisée des Clés', desc: 'Stockage des secrets dans un HSM / Vault d\'État sans injection directe.' },
    { num: 10, titre: 'Mode Dégradé & Circuit Breaker', desc: 'Bascule automatique en cache local en cas de rupture de la passerelle tierce.' },
    { num: 11, titre: 'Compatibilité Rétroactive', desc: 'Versionnage strict dans l\'URL (/api/v1) sans rupture sur les versions N-1.' },
    { num: 12, titre: 'Protection Données Personnelles', desc: 'Anonymisation des identifiants élèves mineurs transmis à l\'extérieur.' },
    { num: 13, titre: 'Journalisation d\'Accès Légal', desc: 'Enregistrement de la finalité administrative pour chaque consultation de dossier.' },
    { num: 14, titre: 'Support Low-Bandwidth', desc: 'Compression gzip/brotli obligatoire pour liaisons télécoms sahéliennes.' },
    { num: 15, titre: 'Homologation ANPDP', desc: 'Validation formelle de chaque connecteur par l\'Autorité de Protection des Données.' }
  ];

  const [stateApis, setStateApis] = useState([
    {
      id: 'API-MAIRIES',
      nom: 'API Mairies & Collectivités (État Civil / ANId)',
      entite: 'Ministère de l\'Intérieur / ANId',
      description: 'Vérification de l\'acte de naissance et certification du NINA (Numéro d\'Identification National).',
      path: '/api/v1/etat-civil/verifier-naissance',
      method: 'POST',
      samplePayload: {
        numeroActe: 'ACT-2016-NIA1-0842',
        nomEnfant: 'Abdourahamane Ibrahim',
        dateNaissance: '2016-04-12',
        commune: 'Arrondissement 1 Niamey'
      } as Record<string, any>,
      mockResponse: {
        statut: 'CONFORME_ETAT_CIVIL',
        registreOfficiel: 'Mairie Niamey 1 — Registre N° 4',
        certifiePar: 'Officier d\'État Civil Principal',
        ninaAttribue: 'NINA-NIG-2016-04-12-883921',
        timestamp: new Date().toISOString(),
        sha256Signature: '4a8b9c1d2e3f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b'
      } as Record<string, any>
    },
    {
      id: 'API-FONCTION-PUBLIQUE',
      nom: 'API Ministère de la Fonction Publique',
      entite: 'Direction Générale de la Fonction Publique',
      description: 'Synchronisation des matricules, radiations, départs à la retraite et avancements d\'échelon.',
      path: '/api/v1/fonction-publique/agents/verifier-statut',
      method: 'GET',
      samplePayload: { matricule: 'ENS-78901' } as Record<string, any>,
      mockResponse: {
        matricule: 'ENS-78901',
        nom: 'Amadou Fatima',
        corps: 'Instituteur Adjoint Certifié',
        position: 'ACTIVITE',
        ministere: 'Ministère de l\'Éducation Nationale',
        echelon: '5ème échelon',
        dateTitularisation: '2022-10-01'
      } as Record<string, any>
    },
    {
      id: 'API-TRESOR',
      nom: 'API SIGFIP / Trésor Public & Finances',
      entite: 'Direction Générale du Trésor et de la Comptabilité Publique',
      description: 'Liquidation budgétaire, mandats LOLF et virements de bourses scolaires.',
      path: '/api/v1/tresor/mandats/ordonnancer',
      method: 'POST',
      samplePayload: { refMandat: 'MAND-2026-081', montant: 45000000, imputation: 'L-2102' } as Record<string, any>,
      mockResponse: {
        mandatId: 'TR-ORD-2026-9921',
        statut: 'PRISE_EN_CHARGE_COMPTABLE',
        banquePaiement: 'BCEAO / Trésor Niamey',
        datePriseEnCharge: new Date().toISOString(),
        signatureTresorier: 'CERT_SIGFIP_SHA256_e817bf904d9c'
      } as Record<string, any>
    },
    {
      id: 'API-SGG-JON',
      nom: 'API Secrétariat Général du Gouvernement (JON)',
      entite: 'SGG / Journal Officiel du Niger',
      description: 'Publication officielle des décrets, arrêtés ministériels et avis réglementaires.',
      path: '/api/v1/sgg/publications/deposer-acte',
      method: 'POST',
      samplePayload: { refActe: 'ARR-2026-0305/MEN/SG', dateSignature: '2026-09-20' } as Record<string, any>,
      mockResponse: {
        statutPublication: 'INSCRIT_AU_SOMMAIRE',
        numeroJON: 'JON N° 19 / 2026',
        dateParution: '2026-10-01',
        conservationLegale: 'WORM 50 ans'
      } as Record<string, any>
    }
  ]);

  const currentApi = stateApis.find(a => a.id === selectedEndpoint) || stateApis[0];

  useEffect(() => {
    setCustomPayloadText(JSON.stringify(currentApi.samplePayload, null, 2));
  }, [currentApi.id]);

  const handleTestCall = async () => {
    setIsCalling(true);
    let parsedPayload: Record<string, any> = currentApi.samplePayload;
    try {
      parsedPayload = JSON.parse(customPayloadText || '{}');
    } catch {
      // fallback on current samplePayload if JSON malformed
    }
    setTimeout(async () => {
      const responseObj = {
        ...currentApi.mockResponse,
        requeteRecue: parsedPayload,
        acteurAppelant: `${currentUser.prenom} ${currentUser.nom}`,
        timestamp: new Date().toISOString()
      };
      setTestResult(responseObj);
      setCallHistory(prev => [
        {
          id: `CALL-${Date.now().toString().slice(-4)}`,
          endpoint: currentApi.path,
          method: currentApi.method,
          actor: `${currentUser.prenom} ${currentUser.nom}`,
          time: new Date().toLocaleTimeString('fr-FR'),
          status: '200 OK'
        },
        ...prev.slice(0, 7)
      ]);
      await AuditLogger.log({
        login: currentUser.login,
        role: currentUser.role,
        action: 'APPEL_PASSERELLE_API_ETAT',
        entite: currentApi.id,
        entiteId: currentApi.path,
        donneesApres: JSON.stringify(parsedPayload)
      });
      setIsCalling(false);
    }, 550);
  };

  const handleRegisterNewApi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!naNom.trim() || !naEntite.trim()) return;
    let parsed = { reference: 'SYNC-2026' } as Record<string, any>;
    try {
      parsed = JSON.parse(naPayloadSample);
    } catch {}
    const newId = `API-CUSTOM-${Date.now().toString().slice(-4)}`;
    const newApi = {
      id: newId,
      nom: naNom.trim(),
      entite: naEntite.trim(),
      description: `${naDescription.trim() || 'Connecteur ministériel personnalisé.'} (Référent technique : ${naResponsable.trim()})`,
      path: naPath.trim(),
      method: naMethod,
      samplePayload: parsed,
      mockResponse: {
        statut: 'CONNECTEUR_ENREGISTRE_ACTIF',
        organePartenaire: naEntite.trim(),
        referentTechnique: naResponsable.trim(),
        conformiteOpenAPI: '3.1 VALIDEE'
      }
    };
    setStateApis(prev => [newApi, ...prev]);
    setSelectedEndpoint(newId);
    setActiveTab('SWAGGER');
    setIsNewApiModalOpen(false);
    setNaNom('');
    setNaEntite('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DECLARATION_CONNECTEUR_API_ETAT',
      entite: 'API_GATEWAY',
      entiteId: newId,
      donneesApres: JSON.stringify(newApi)
    });
  };

  const copyToken = () => {
    setCopiedKey(true);
    navigator.clipboard?.writeText('eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.sigea_gov_token_prod_2026');
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Titre IX.4 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Titre IX.4 CCT · Spécification OpenAPI 3.1
              </span>
              <span className="text-xs font-semibold text-slate-500">
                15 Règles Strictes d'Interfaçage de l'État
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              API Gateway & Passerelles d'Interopérabilité de l'État
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Échanges sécurisés par tokens JWT signés, OAuth 2.0 / OIDC, limitation de débit (rate limiting), temps de réponse p95 &lt; 800ms et journalisation inaltérable.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsNewApiModalOpen(true)}
              className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Déclarer Connecteur API</span>
            </button>
            <div className="flex items-center gap-2 text-xs font-mono bg-slate-100 text-slate-800 px-3 py-1.5 rounded-lg border border-slate-200">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>SLO p95: &lt; 800ms</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('GATEWAY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'GATEWAY'
                ? 'bg-theme-accent text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            Passerelles & 15 Règles de l'État
          </button>
          <button
            onClick={() => {
              setActiveTab('ETAT_CIVIL');
              setSelectedEndpoint('API-MAIRIES');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'ETAT_CIVIL'
                ? 'bg-theme-accent text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Connecteur ANId & État Civil
          </button>
          <button
            onClick={() => {
              setActiveTab('SIGFIP');
              setSelectedEndpoint('API-TRESOR');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'SIGFIP'
                ? 'bg-theme-accent text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Connecteur Finances SIGFIP / Solde
          </button>
          <button
            onClick={() => setActiveTab('SWAGGER')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'SWAGGER'
                ? 'bg-theme-accent text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Spécification OpenAPI 3.1 & Sandbox
          </button>
        </div>
      </div>

      {/* TAB 1: 15 REGLES DE L'ETAT */}
      {activeTab === 'GATEWAY' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Les 15 Règles Strictes d'Interfaçage Technique de l'État (Titre IX.4 CCT)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Réglementation nationale sur l'échange de données publiques entre départements ministériels
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded">
              15/15 Conformes
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {reglesInterop.map(r => (
              <div key={r.num} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 w-6 h-6 rounded flex items-center justify-center shrink-0">
                    {r.num}
                  </span>
                  <h4 className="text-xs font-bold text-slate-900">{r.titre}</h4>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed pl-8">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TABS TESTEUR (ETAT_CIVIL, SIGFIP ou SWAGGER) */}
      {(activeTab === 'ETAT_CIVIL' || activeTab === 'SIGFIP' || activeTab === 'SWAGGER') && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-white bg-emerald-800 px-2.5 py-0.5 rounded">
                  {currentApi.method}
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">
                  {currentApi.path}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Organe partenaire : {currentApi.entite} · {currentApi.description}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copyToken}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-300"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey ? 'Token Copié' : 'Bearer JWT'}
              </button>
              <button
                onClick={handleTestCall}
                disabled={isCalling}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Play className={`w-3.5 h-3.5 ${isCalling ? 'animate-spin' : ''}`} />
                {isCalling ? 'Exécution...' : 'Tester Endpoint (Live)'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {stateApis.map(api => (
              <button
                key={api.id}
                type="button"
                onClick={() => setSelectedEndpoint(api.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                  selectedEndpoint === api.id
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {api.nom}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Payload Requête Éditable */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl font-mono space-y-2">
              <div className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400 flex items-center justify-between">
                <span>Requête JSON Éditable</span>
                <span className="text-amber-700 dark:text-amber-400">Content-Type: application/json</span>
              </div>
              <textarea
                rows={7}
                value={customPayloadText}
                onChange={(e) => setCustomPayloadText(e.target.value)}
                className="w-full text-[11px] text-emerald-800 dark:text-emerald-300 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Réponse API */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl font-mono space-y-2">
              <div className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400 flex items-center justify-between">
                <span>Réponse Passerelle Sécurisée</span>
                <span className="text-emerald-700 dark:text-emerald-400">Status: 200 OK · 142ms</span>
              </div>
              {testResult ? (
                <pre className="text-[11px] overflow-x-auto text-slate-900 dark:text-amber-200 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700 max-h-48">
                  {JSON.stringify(testResult, null, 2)}
                </pre>
              ) : (
                <div className="text-slate-500 dark:text-slate-400 py-10 text-center text-xs">
                  Modifiez le JSON si besoin et cliquez sur "Tester Endpoint (Live)".
                </div>
              )}
            </div>
          </div>

          {callHistory.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-700">Journal des Appels Récents ({callHistory.length})</div>
              <div className="space-y-1 text-[11px] font-mono">
                {callHistory.map(ch => (
                  <div key={ch.id} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
                    <span><strong>{ch.method}</strong> {ch.endpoint} · Acteur: {ch.actor}</span>
                    <span className="text-emerald-700 font-bold">{ch.status} · {ch.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL DÉCLARER CONNECTEUR API */}
      {isNewApiModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Déclarer un Connecteur API & Référent Technique</h3>
              <button onClick={() => setIsNewApiModalOpen(false)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleRegisterNewApi} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Nom du Connecteur API *</label>
                  <input type="text" required value={naNom} onChange={(e) => setNaNom(e.target.value)} placeholder="Ex: API Bourses & Aide Sociale ANAB" className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Organe Partenaire *</label>
                  <input type="text" required value={naEntite} onChange={(e) => setNaEntite(e.target.value)} placeholder="Ex: Agence Nationale Allocations" className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Référent Technique (Acteur)</label>
                  <input type="text" value={naResponsable} onChange={(e) => setNaResponsable(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Méthode HTTP</label>
                  <select value={naMethod} onChange={(e) => setNaMethod(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    <option value="POST">POST</option>
                    <option value="GET">GET</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Chemin Endpoint</label>
                  <input type="text" value={naPath} onChange={(e) => setNaPath(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Description Fonctionnelle</label>
                  <input type="text" value={naDescription} onChange={(e) => setNaDescription(e.target.value)} placeholder="Objets échangés et fréquence..." className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Payload JSON Exemple</label>
                  <textarea rows={3} value={naPayloadSample} onChange={(e) => setNaPayloadSample(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewApiModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer">Enregistrer Connecteur</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
