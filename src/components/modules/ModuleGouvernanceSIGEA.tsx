import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  CheckSquare, 
  Layers, 
  Users, 
  FileCheck2, 
  AlertCircle, 
  Clock, 
  Award,
  Search,
  CheckCircle2,
  Calendar,
  PlusCircle,
  Download,
  X,
  Send,
  FileText,
  Vote
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { ModuleSondagesAdministratifs } from './gouvernance/ModuleSondagesAdministratifs';

interface ModuleGouvernanceSIGEAProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleGouvernanceSIGEA: React.FC<ModuleGouvernanceSIGEAProps> = ({ currentUser, activeSubModule }) => {
  const [activeTab, setActiveTab] = useState<'DOD' | 'COMITES' | 'REUNIONS' | 'SONDAGES'>('DOD');
  const [showPvModal, setShowPvModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'gov_dod') setActiveTab('DOD');
    else if (activeSubModule === 'gov_comites') setActiveTab('COMITES');
    else if (activeSubModule === 'gov_reunions') setActiveTab('REUNIONS');
    else if (activeSubModule === 'gov_sondages') setActiveTab('SONDAGES');
  }, [activeSubModule]);

  // Les 5 Comités de Gouvernance Obligatoires (Titre VII.19-23)
  const comites = [
    {
      code: 'COPIL_SIGEA',
      nom: 'Comité de Pilotage Stratégique du SIGEA',
      president: 'Ministre de l\'Éducation Nationale',
      rapporteur: 'Secrétaire Général (SG)',
      composition: 'Ministre (Président), SG (Rapporteur), DG, DRH, DRFM, DS/PI, Représentants PTF',
      frequence: 'Trimestrielle minimum',
      statut: 'ACTIF'
    },
    {
      code: 'COMTECH_SIGEA',
      nom: 'Comité Technique du SIGEA',
      president: 'Secrétaire Général',
      rapporteur: 'DS/PI (Directeur Informatique)',
      composition: 'SG, DS/PI, RSSI, Data Officer, Architectes, Cellule Qualité, DSI',
      frequence: 'Mensuelle minimum',
      statut: 'ACTIF'
    },
    {
      code: 'CSSI',
      nom: 'Comité de Sécurité des SI',
      president: 'Secrétaire Général',
      rapporteur: 'RSSI (Sécurité de l\'Information)',
      composition: 'SG, RSSI, Cellule Informatique, Cellule Juridique, Représentant ANPDP',
      frequence: 'Trimestrielle minimum',
      statut: 'ACTIF'
    },
    {
      code: 'DATA_GOV',
      nom: 'Comité de Gouvernance des Données (MDM)',
      president: 'Secrétaire Général',
      rapporteur: 'Data Officer National',
      composition: 'SG, Data Officer, Propriétaires des référentiels (DGE, DRH, DEP, DIES), Cellule Qualité',
      frequence: 'Mensuelle minimum',
      statut: 'ACTIF'
    },
    {
      code: 'COMITE_METIER',
      nom: 'Comité Métier Utilisateurs & Recette',
      president: 'Secrétaire Général',
      rapporteur: 'Représentants Utilisateurs Métier',
      composition: 'SG, Représentants utilisateurs (enseignants, directeurs, inspecteurs, DREN, DDEN), Cellule Support',
      frequence: 'Mensuelle minimum',
      statut: 'ACTIF'
    }
  ];

  // Les 55 Conditions contractuelles complètes de la Definition of Done (Titre XI.1 CCT)
  const dodConditions = [
    { num: 1, text: 'Codée, testée et documentée conformément au CCT' },
    { num: 2, text: 'Respect strict de la matrice RBAC / ABAC (23 rôles)' },
    { num: 3, text: 'Workflow de validation hiérarchique exécutable et traçable' },
    { num: 4, text: 'Rapport ou document officiel générable et exportable (PDF/Excel)' },
    { num: 5, text: 'Notification push et email transmise au destinataire légal' },
    { num: 6, text: 'Mode offline fonctionnel avec file d\'attente FIFO cryptée' },
    { num: 7, text: 'Action journalisée dans l\'audit log WORM inviolable 50 ans' },
    { num: 8, text: 'Boîte à outils de l\'acteur complète (24 éléments obligatoires)' },
    { num: 9, text: 'Acte régalien hybride généré avec QR code crypté et hash SHA-256' },
    { num: 10, text: 'Validation et recette formelle par le représentant métier MEN' },
    { num: 11, text: 'Couverture intégrale de tous les acteurs des Arrêtés 0116 et 0117' },
    { num: 12, text: 'Respect des règles d\'unicité absolue (MDM strict 28 entités)' },
    { num: 13, text: 'Référence obligatoire à une base légale valide (Code de la Fonction Publique, etc.)' },
    { num: 14, text: 'Tests unitaires conformes avec couverture globale ≥ 80 %' },
    { num: 15, text: 'Tests d\'intégration de bout en bout passés avec succès' },
    { num: 16, text: 'Spécification technique OpenAPI 3.1 rigoureusement documentée' },
    { num: 17, text: 'Conformité aux règles de sécurité OWASP Top 10 et chiffrement TLS 1.3 / AES-256' },
    { num: 18, text: 'Accessibilité numérique universelle WCAG 2.2 niveau AA' },
    { num: 19, text: 'Support des langues nationales (Hausa, Zarma, Fulfulde, Tamasheq)' },
    { num: 20, text: 'Gestion exhaustive du personnel enseignant et d\'appui par école (Art. 1.8)' },
    { num: 21, text: 'Garantie de la liste officielle des élèves par enseignant (Art. 1.9)' },
    { num: 22, text: 'Réconciliation automatique GED par QR code matricule' },
    { num: 23, text: 'Archivage à valeur probante WORM garanti pendant 50 ans' },
    { num: 24, text: 'Double authentification 2FA pour les postes de haute responsabilité' },
    { num: 25, text: 'Détection automatique et résolution guidée des doublons MDM' },
    { num: 26, text: 'Contrôle automatique du plafond budgétaire LOLF et engagement DRFM' },
    { num: 27, text: 'Génération du bulletin scolaire avec sceau d\'État et code de vérification' },
    { num: 28, text: 'Contrôle automatisé des critères de promotion et redoublement' },
    { num: 29, text: 'Traçabilité intégrale des mouvements de stocks de vivres PAM et cantines' },
    { num: 30, text: 'Cartographie SIG géoréférencée des 22 890 établissements' },
    { num: 31, text: 'Barème automatisé du mouvement national des enseignants (DRH)' },
    { num: 32, text: 'Contrôle de conformité statutaire des agréments des établissements privés' },
    { num: 33, text: 'Simulation d\'impact What-If pour les réorganisations ministérielles' },
    { num: 34, text: 'Gestion centralisée des centres d\'examens et anonymat des copies' },
    { num: 35, text: 'Interface réactive et optimisée pour terminaux mobiles 3G/4G' },
    { num: 36, text: 'Ségrégation stricte des environnements Dev / Staging / Production' },
    { num: 37, text: 'Restauration testée des sauvegardes avec RTO < 2h et RPO < 15min' },
    { num: 38, text: 'Plan de contingence et scolarisation d\'urgence opérationnels' },
    { num: 39, text: 'Gestion transparente des organes de gestion communautaires (COGES)' },
    { num: 40, text: 'Interopérabilité testée avec le Ministère des Finances (SIGFIP)' },
    { num: 41, text: 'Synchronisation certifiée avec l\'État Civil National (ANId)' },
    { num: 42, text: 'Dématérialisation complète du parapheur ministériel' },
    { num: 43, text: 'Signature électronique certifiée par clé cryptographique' },
    { num: 44, text: 'Journalisation d\'accès aux données sensibles d\'élèves mineurs' },
    { num: 45, text: 'Tableau de bord de pilotage exécutif avec indicateurs de performance' },
    { num: 46, text: 'Suivi des inspections pédagogiques et rapports CAPED automatisés' },
    { num: 47, text: 'Gestion des bourses, allocations et manuels scolaires gratuits' },
    { num: 48, text: 'Alerte automatisée en cas d\'absence prolongée non justifiée' },
    { num: 49, text: 'Auditabilité complète des décisions de jurys d\'examens nationaux' },
    { num: 50, text: 'Support complet de l\'enseignement technique et professionnel (FPT)' },
    { num: 51, text: 'Manuel d\'utilisation et guides d\'exploitation mis à disposition' },
    { num: 52, text: 'Plan de transfert de compétences aux équipes techniques MEN validé' },
    { num: 53, text: 'Certification de non-dépendance technologique propriétaire' },
    { num: 54, text: 'Zéro régression sur les fonctionnalités préexistantes' },
    { num: 55, text: 'Approbation sans réserve par le Comité de Pilotage Stratégique (COPIL)' }
  ];

  const [procesVerbaux, setProcesVerbaux] = useState([
    {
      id: 'PV-COPIL-2026-03',
      comite: 'COPIL_SIGEA',
      titre: 'Session Ordinaire T3 — Validation du Plan de Déploiement Phase 2',
      date: '2026-09-15',
      president: 'Ministre de l\'Éducation Nationale',
      decisions: 'Validation de l\'ouverture du module Affectation Éducative et intégration SIGFIP.',
      fichier: 'PV_Signe_COPIL_T3_2026.pdf',
      statut: 'SIGNE'
    },
    {
      id: 'PV-CSSI-2026-02',
      comite: 'CSSI',
      titre: 'Audit de Sécurité des Données d\'Identification Élèves & 2FA',
      date: '2026-08-28',
      president: 'Secrétaire Général',
      decisions: 'Mise en place obligatoire de la clé OTP pour les ordonnateurs de dépenses.',
      fichier: 'PV_CSSI_Audit_Data_2026.pdf',
      statut: 'SIGNE'
    },
    {
      id: 'PV-DATA-2026-06',
      comite: 'DATA_GOV',
      titre: 'Homologation des Règles de Résolution des Doublons UEI',
      date: '2026-09-02',
      president: 'Secrétaire Général',
      decisions: 'Adoption de l\'algorithme Levenshtein pour l\'identification biométrique des enseignants.',
      fichier: 'PV_DATA_GOV_Regles_MDM.pdf',
      statut: 'SIGNE'
    }
  ]);

  const [pvForm, setPvForm] = useState({
    comite: 'COPIL_SIGEA',
    titre: '',
    decisions: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleCreatePv = (e: React.FormEvent) => {
    e.preventDefault();
    const newPv = {
      id: `PV-${pvForm.comite.split('_')[0]}-${Date.now().toString().slice(-4)}`,
      comite: pvForm.comite,
      titre: pvForm.titre,
      date: pvForm.date,
      president: `${currentUser.prenom} ${currentUser.nom}`,
      decisions: pvForm.decisions,
      fichier: `PV_${pvForm.comite}_${Date.now()}.pdf`,
      statut: 'SIGNE'
    };
    setProcesVerbaux([newPv, ...procesVerbaux]);
    setShowPvModal(false);
    setToastMessage(`Procès-Verbal ${newPv.id} enregistré et scellé au registre de gouvernance.`);
    setTimeout(() => setToastMessage(null), 4000);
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

      {/* Header Titre VII & XI */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Titre VII & Titre XI CCT
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Comités Stratégiques & Definition of Done (55 Conditions Complètes)
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Gouvernance du SIGEA-MEN & Non-Contentieux Contractuel
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Règles d'arbitrage, comités institutionnels (COPIL, COMTECH, CSSI, DATA_GOV, COMITE_METIER) et conformité stricte aux 55 critères d'achèvement de la Definition of Done.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Conformité DoD</span>
              <span className="text-xl font-black text-emerald-800 tabular-nums">55/55 (100 %)</span>
            </div>
            <button
              onClick={() => setShowPvModal(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Consigner PV de Comité
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab('DOD')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'DOD'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CheckSquare className="w-3.5 h-3.5" />
          Definition of Done (DoD 55 Conditions)
        </button>

        <button
          onClick={() => setActiveTab('COMITES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'COMITES'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Les 5 Comités de Gouvernance du SIGEA
        </button>

        <button
          onClick={() => setActiveTab('REUNIONS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'REUNIONS'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Procès-Verbaux & Délibérations Scellées
        </button>

        <button
          onClick={() => setActiveTab('SONDAGES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'SONDAGES'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Vote className="w-3.5 h-3.5" />
          Sondages Administratifs Réformes
        </button>
      </div>

      {/* TAB 1: DEFINITION OF DONE */}
      {activeTab === 'DOD' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Matrice d'Exigences Contractuelles (Titre XI.1 - 55 Conditions Vérifiées)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Une fonctionnalité n'est considérée comme livrée et payable que si toutes les conditions ci-dessous sont réunies.
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded">
              55 Critères Validés (100 %)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
            {dodConditions.map(item => (
              <div key={item.num} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/60 flex items-center justify-between hover:bg-emerald-50/40 transition-colors">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-bold text-emerald-800 bg-emerald-100 w-7 h-6 rounded flex items-center justify-center shrink-0">
                    {item.num}
                  </span>
                  <span className="text-xs font-medium text-slate-800">{item.text}</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: COMITES DE GOUVERNANCE */}
      {activeTab === 'COMITES' && (
        <div className="space-y-4">
          {comites.map(com => (
            <div key={com.code} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div>
                  <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    {com.code}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{com.nom}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Rythme des réunions</span>
                  <span className="text-xs font-semibold text-slate-800">{com.frequence}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase block">Présidence & Rapporteur :</span>
                  <div className="font-bold text-slate-900 mt-0.5">Président : {com.president}</div>
                  <div className="text-slate-600">Rapporteur : {com.rapporteur}</div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase block">Composition officielle :</span>
                  <div className="text-slate-700 mt-0.5">{com.composition}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: PROCES-VERBAUX DE GOUVERNANCE */}
      {activeTab === 'REUNIONS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Procès-Verbaux, Délibérations & Arbitrages Ministériels
            </h3>
            <span className="text-xs text-slate-500 font-mono">Registre Inviolable Titre VII</span>
          </div>

          <div className="space-y-3">
            {procesVerbaux.map(pv => (
              <div key={pv.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      {pv.id}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{pv.titre}</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Présidé par : <span className="font-semibold text-slate-800">{pv.president}</span> — Date : {pv.date}
                  </p>
                  <p className="text-xs text-slate-500 italic mt-1 bg-white p-2 rounded border border-slate-200">
                    « {pv.decisions} »
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button 
                    onClick={() => {
                      setToastMessage(`Téléchargement du ${pv.fichier} avec cachet numérique.`);
                      setTimeout(() => setToastMessage(null), 3000);
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Télécharger PV Scellé
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SONDAGES ADMINISTRATIFS */}
      {activeTab === 'SONDAGES' && (
        <ModuleSondagesAdministratifs currentUser={currentUser} />
      )}

      {/* MODAL CONSIGNATION PV */}
      {showPvModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-700" />
                Consigner une Délibération de Comité
              </h3>
              <button onClick={() => setShowPvModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePv} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Comité Concerné</label>
                <select 
                  value={pvForm.comite}
                  onChange={(e) => setPvForm({...pvForm, comite: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                >
                  <option value="COPIL_SIGEA">COPIL_SIGEA (Comité de Pilotage Stratégique)</option>
                  <option value="COMTECH_SIGEA">COMTECH_SIGEA (Comité Technique)</option>
                  <option value="CSSI">CSSI (Comité de Sécurité des SI)</option>
                  <option value="DATA_GOV">DATA_GOV (Comité de Gouvernance des Données)</option>
                  <option value="COMITE_METIER">COMITE_METIER (Comité Métier & Recette)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Ordre du Jour / Titre de la Session</label>
                <input 
                  type="text" 
                  value={pvForm.titre}
                  onChange={(e) => setPvForm({...pvForm, titre: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  placeholder="Ex: Validation de la clôture budgétaire et recette..."
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Date de la Réunion</label>
                <input 
                  type="date" 
                  value={pvForm.date}
                  onChange={(e) => setPvForm({...pvForm, date: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Synthèse des Arbitrages & Décisions Prises</label>
                <textarea 
                  value={pvForm.decisions}
                  onChange={(e) => setPvForm({...pvForm, decisions: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  rows={4}
                  placeholder="Inscrivez les résolutions formelles adoptées..."
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPvModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-bold hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 text-white rounded-lg font-bold hover:bg-emerald-800 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Sceller au Registre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
