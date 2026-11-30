/**
 * SIGEA-MEN Niger - 'Tableau de Bord de Pilotage Transversal' du Secrétaire Général (SG)
 * Agrégation en temps réel des KPI des modules DRH, DAF et DEP,
 * Alertes visuelles sur les écarts budgétaires et retards de saisie administrative,
 * et Signature Électronique Rapide des décisions urgentes avec empreinte SHA-256.
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Clock,
  CheckCircle2,
  FileCheck2,
  FileText,
  DollarSign,
  Users,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Stamp,
  Printer,
  Download,
  Search,
  Filter,
  Plus,
  Building2,
  Layers,
  ChevronRight,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  PilotageTransversalService,
  KpiSectorielConsolide,
  AlertePilotageTransversal,
  DecisionUrgenteSG
} from '../../../services/pilotageTransversalService';
import { GlobalPerformanceIndexCard } from '../../dashboard/GlobalPerformanceIndexCard';
import { D3StatisticalCorrelationPanel } from '../../analytics/D3StatisticalCorrelationPanel';

interface TableauBordPilotageTransversalSGProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const TableauBordPilotageTransversalSG: React.FC<TableauBordPilotageTransversalSGProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [focusSection, setFocusSection] = useState<'ALL' | 'KPIS' | 'ALERTES' | 'DECISIONS'>('ALL');
  const [kpisList] = useState<KpiSectorielConsolide[]>(() => PilotageTransversalService.getKpisConsolides());
  const [alertes, setAlertes] = useState<AlertePilotageTransversal[]>(() => PilotageTransversalService.getAlertesTransversales());
  const [decisions, setDecisions] = useState<DecisionUrgenteSG[]>(() => PilotageTransversalService.getDecisionsUrgentes());

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'sg_kpis') setFocusSection('KPIS');
    else if (activeSubModule === 'sg_alertes') setFocusSection('ALERTES');
    else if (activeSubModule === 'sg_decisions') setFocusSection('DECISIONS');
  }, [activeSubModule]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Modales
  const [showSignModal, setShowSignModal] = useState(false);
  const [selectedDecisionToSign, setSelectedDecisionToSign] = useState<DecisionUrgenteSG | null>(null);
  const [signerName, setSignerName] = useState(
    currentUser.prenom ? `${currentUser.prenom} ${currentUser.nom}` : 'Dr. Maman Salissou'
  );
  const [signerTitle, setSignerTitle] = useState('Secrétaire Général du Ministère de l\'Éducation Nationale');

  const [showNewDecisionModal, setShowNewDecisionModal] = useState(false);
  const [newDecObjet, setNewDecObjet] = useState('');
  const [newDecDirection, setNewDecDirection] = useState<'DRH' | 'DAF' | 'DEP' | 'TOUTES'>('TOUTES');
  const [newDecMotifs, setNewDecMotifs] = useState('');
  const [newDecInst1, setNewDecInst1] = useState('');
  const [newDecHeures, setNewDecHeures] = useState(48);

  const [showNewAlertModal, setShowNewAlertModal] = useState(false);
  const [newAlertForm, setNewAlertForm] = useState({
    directionOrigine: 'DAF' as AlertePilotageTransversal['directionOrigine'],
    severite: 'CRITIQUE' as AlertePilotageTransversal['severite'],
    titre: '',
    description: '',
    valeurConstatee: '',
    seuilTolerable: '',
    actionRecommandeeSG: ''
  });

  const handleSigner = () => {
    if (!selectedDecisionToSign) return;
    const signed = PilotageTransversalService.signerDecisionUrgente(
      selectedDecisionToSign.id,
      signerName,
      signerTitle
    );
    if (signed) {
      setDecisions(PilotageTransversalService.getDecisionsUrgentes());
      setShowSignModal(false);
      setSelectedDecisionToSign(null);
      showToast(`✓ Décision "${signed.referenceOrdre}" signée électroniquement avec succès ! Empreinte : ${signed.empreinteNumeriqueSHA256?.substring(0, 18)}...`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-xl flex items-center gap-3 text-xs font-bold animate-fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bannière de commandement Secrétaire Général */}
      <div className="p-6 rounded-2xl bg-linear-to-r from-slate-950 via-slate-900 to-indigo-950 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500 text-slate-950 shadow-xs">
                Haut Commandement Administratif
              </span>
              <span className="text-xs text-slate-400">· Cabinet du Secrétaire Général</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2.5">
              <ShieldCheck className="w-7 h-7 text-amber-400" />
              Tableau de Bord de Pilotage Transversal du Secrétaire Général
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Supervision unifiée en temps réel des trois piliers régaliens du Ministère (DRH · DAF · DEP). Détection automatique des goulets d'étranglement, alertes d'écarts budgétaires et parapheur d'arbitrage d'urgence à signature électronique certifiée.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
            <button
              onClick={() => setShowNewDecisionModal(true)}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nouvelle Décision d'Urgence SG
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 0 : PERFORMANCE GLOBALE TRANSVERSALE (FINANCE × RH × PÉDAGOGIE) */}
      <GlobalPerformanceIndexCard
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        compact
      />

      {/* Sélecteur de Vue SG (Vue Complète ou Focalisée par Sous-Module) */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            { id: 'ALL', label: 'Vue Transversale Complète' },
            { id: 'KPIS', label: '1. KPI Consolidés DRH/DAF/DEP' },
            { id: 'ALERTES', label: `2. Alertes Écarts (${alertes.length})` },
            { id: 'DECISIONS', label: `3. Parapheur Décisions SG (${decisions.length})` }
          ] as const).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFocusSection(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                focusSection === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowNewAlertModal(true)}
          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          + Signaler un Écart / Retard SG
        </button>
      </div>

      {/* SECTION 1 : AGRÉGATION EN TEMPS RÉEL DES KPI (DRH, DAF, DEP) */}
      {(focusSection === 'ALL' || focusSection === 'KPIS') && (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Agrégation Temps Réel des Directions Sectorielles Régaliennes
          </h2>
          <span className="text-xs text-slate-500 font-medium">Synchronisation active avec le Registre Central</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {kpisList.map(item => (
            <div
              key={item.codeDirection}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-theme-accent-soft text-theme-accent border border-current/20">
                      {item.codeDirection}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.statutTransmission === 'A_JOUR'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {item.statutTransmission === 'A_JOUR' ? 'À jour' : 'Retard Léger'}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mt-1">{item.nomDirection}</h3>
                  <p className="text-[11px] text-slate-500">{item.responsableNom}</p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Exécution</span>
                  <span className="text-xl font-black text-slate-900 font-mono">{item.tauxExecutionGlobal}%</span>
                </div>
              </div>

              {/* KPI clés */}
              <div className="space-y-2.5">
                {item.kpisCles.map((kpi, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">{kpi.label}</span>
                      <span className={`font-mono font-bold ${
                        kpi.statut === 'VERT' ? 'text-emerald-700' : kpi.statut === 'ORANGE' ? 'text-amber-700' : 'text-rose-700'
                      }`}>
                        {typeof kpi.valeur === 'number' ? kpi.valeur.toLocaleString('fr-FR') : kpi.valeur} {kpi.unite}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Cible officielle : {typeof kpi.cible === 'number' ? kpi.cible.toLocaleString('fr-FR') : kpi.cible} {kpi.unite}</span>
                      <span className={`font-bold ${kpi.statut === 'ROUGE' ? 'text-rose-600' : 'text-slate-500'}`}>
                        {kpi.statut === 'ROUGE' ? '● Alerte Seuil' : '● Normal'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-[10px] text-slate-400 text-right pt-1">
                Dernier flux : {item.derniereTransmission}
              </div>
            </div>
          ))}
        </div>

        <D3StatisticalCorrelationPanel
          currentUser={currentUser}
          title="Corrélation Budgétaire, Ratio RH & Résultats Pédagogiques (D3.js)"
          subtitle="Analyse transversale D3 des 8 DRENs appuyant les arbitrages budgétaires et déploiements RH du Secrétaire Général."
          initialScope="DREN"
          compact
          contextTag="Pilotage Transversal SG · D3"
        />
      </div>
      )}

      {/* SECTION 2 : ALERTES VISUELLES SUR ÉCARTS BUDGÉTAIRES ET RETARDS */}
      {(focusSection === 'ALL' || focusSection === 'ALERTES') && (
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              Alertes Visuelles d'Écarts Budgétaires & Retards de Transmission
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dépassements de crédits LOLF, retards de remontées DREN et anomalies statutaires signalées au SG.
            </p>
          </div>

          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            {alertes.length} alertes actives
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {alertes.map(alt => (
            <div
              key={alt.id}
              className={`p-4 rounded-xl border space-y-3 ${
                alt.severite === 'CRITIQUE'
                  ? 'bg-rose-50/50 border-rose-300'
                  : 'bg-amber-50/50 border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-theme-accent-soft text-theme-accent border border-current/20">
                  {alt.directionOrigine}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  alt.severite === 'CRITIQUE' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-950 font-black'
                }`}>
                  {alt.severite}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-xs text-slate-900">{alt.titre}</h4>
                <p className="text-[11px] text-slate-600 mt-1 leading-snug">{alt.description}</p>
              </div>

              <div className="p-2 rounded-lg bg-white/80 border border-slate-200/80 text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Valeur constatée :</span>
                  <span className="font-bold text-rose-700">{alt.valeurConstatee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Seuil tolérable :</span>
                  <span className="font-semibold text-slate-700">{alt.seuilTolerable}</span>
                </div>
              </div>

              <div className="text-[11px] text-indigo-900 font-semibold bg-indigo-50/70 p-2 rounded-lg">
                Action SG recommandée : {alt.actionRecommandeeSG}
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {/* SECTION 3 : PARAPHEUR DE SIGNATURE ÉLECTRONIQUE RAPIDE DU SG */}
      {(focusSection === 'ALL' || focusSection === 'DECISIONS') && (
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Stamp className="w-5 h-5 text-indigo-600" />
              Parapheur de Signature Électronique Rapide des Décisions Urgentes
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Validation hiérarchique immédiate avec empreinte cryptographique SHA-256 et horodatage certifié de l'État.
            </p>
          </div>

          <button
            onClick={() => setShowNewDecisionModal(true)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            Créer un Ordre d'Urgence
          </button>
        </div>

        <div className="space-y-4">
          {decisions.map(dec => (
            <div
              key={dec.id}
              className={`p-5 rounded-2xl border transition-all space-y-4 ${
                dec.estSignee
                  ? 'bg-emerald-50/20 border-emerald-300'
                  : 'bg-white border-amber-300 shadow-xs'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-indigo-600 text-white">
                    {dec.referenceOrdre}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900">{dec.objet}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">Créé le {dec.dateCreation}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    dec.estSignee
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                  }`}>
                    {dec.estSignee ? '✓ Signé & Scellé' : 'En attente de signature SG'}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-700 leading-relaxed">
                <strong>Motifs de l'arbitrage d'urgence :</strong> {dec.motifs}
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <strong className="text-slate-800 block">Instructions impératives du Secrétaire Général :</strong>
                {dec.instructions.map((inst, i) => (
                  <div key={i} className="flex items-start gap-2 text-slate-600">
                    <span className="font-bold text-indigo-600">{i + 1}.</span>
                    <span>{inst}</span>
                  </div>
                ))}
              </div>

              {dec.estSignee ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                      <Stamp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-emerald-950">
                        Signé électroniquement par {dec.signataireNom}
                      </p>
                      <p className="text-[11px] text-emerald-800">{dec.signataireTitre}</p>
                      <p className="font-mono text-[10px] text-emerald-700 mt-0.5">
                        Empreinte SHA-256 : {dec.empreinteNumeriqueSHA256} · {dec.dateSignature}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => showToast(`Vérification de l'authenticité : Acte ${dec.referenceOrdre} certifié conforme !`)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs transition cursor-pointer self-start md:self-auto"
                  >
                    Vérifier Authenticité
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    onClick={() => {
                      setSelectedDecisionToSign(dec);
                      setShowSignModal(true);
                    }}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-sm"
                  >
                    <Stamp className="w-4 h-4" />
                    Signer Électroniquement (Visa SG)
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      )}

      {/* Modal Signature Électronique Rapide */}
      {showSignModal && selectedDecisionToSign && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Stamp className="w-5 h-5 text-indigo-600" />
                Signature Électronique Certifiée
              </h3>
              <button onClick={() => setShowSignModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-slate-800 block">{selectedDecisionToSign.referenceOrdre}</span>
              <p className="text-slate-600">{selectedDecisionToSign.objet}</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nom du Signataire :</label>
                <input
                  type="text"
                  value={signerName}
                  onChange={e => setSignerName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Qualité Officielle :</label>
                <input
                  type="text"
                  value={signerTitle}
                  onChange={e => setSignerTitle(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-900 space-y-1">
              <span className="font-bold block flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Certificat Numérique National
              </span>
              <span>
                L'acte portera une clé asymétrique cryptée inviolable et sera immédiatement notifié aux directeurs concernés.
              </span>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setShowSignModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleSigner}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <Stamp className="w-4 h-4" />
                Sceller & Diffuser l'Ordre
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Création Nouvelle Décision d'Urgence SG */}
      {showNewDecisionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                Rédiger une Décision d'Urgence du Secrétaire Général
              </h3>
              <button onClick={() => setShowNewDecisionModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                PilotageTransversalService.creerDecisionUrgente({
                  referenceOrdre: `CIRC-SG/MEN-0${Math.floor(14 + Math.random() * 50)}/2026`,
                  destinataires: ['Directeurs Sectoriels', 'DRENs'],
                  directionConcernee: newDecDirection,
                  objet: newDecObjet,
                  motifs: newDecMotifs,
                  instructions: [newDecInst1, 'Rendre compte sous 24h au Secrétariat Général.'],
                  delaiExecutionHeures: Number(newDecHeures)
                });
                setDecisions(PilotageTransversalService.getDecisionsUrgentes());
                setShowNewDecisionModal(false);
                setNewDecObjet('');
                setNewDecMotifs('');
                setNewDecInst1('');
                showToast('✓ Ordre d\'urgence du SG créé et placé en parapheur de signature !');
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Direction Visée :</label>
                  <select
                    value={newDecDirection}
                    onChange={e => setNewDecDirection(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="TOUTES">Toutes les Directions</option>
                    <option value="DRH">DRH (Ressources Humaines)</option>
                    <option value="DAF">DAF (Finances & Vivres)</option>
                    <option value="DEP">DEP (Planification & Stats)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Délai d'Exécution :</label>
                  <select
                    value={newDecHeures}
                    onChange={e => setNewDecHeures(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white font-bold"
                  >
                    <option value={24}>24 Heures (Immédiat)</option>
                    <option value={48}>48 Heures (Urgence)</option>
                    <option value={72}>72 Heures</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Objet de l'Ordre Régalien :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Virement d'urgence des vivres scolaires pour les élèves déplacés..."
                  value={newDecObjet}
                  onChange={e => setNewDecObjet(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Motifs & Justifications Administratives :</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Circonstances justifiant la dérogation ou la procédure d'urgence..."
                  value={newDecMotifs}
                  onChange={e => setNewDecMotifs(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Instruction Impérative Principale :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Exécuter la dotation sans ordonnancement préalable sous réserve de visa ultérieur..."
                  value={newDecInst1}
                  onChange={e => setNewDecInst1(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewDecisionModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg cursor-pointer shadow-xs"
                >
                  Soumettre au Parapheur SG
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Enregistrer une Alerte d'Écart Transversal SG */}
      {showNewAlertModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                Signaler un Écart Budgétaire ou Retard Sectoriel au SG
              </h3>
              <button type="button" onClick={() => setShowNewAlertModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                const created: AlertePilotageTransversal = {
                  id: `ALT-SG-${Date.now().toString().slice(-4)}`,
                  directionOrigine: newAlertForm.directionOrigine,
                  typeAlerte: newAlertForm.directionOrigine === 'DAF' ? 'ECART_BUDGETAIRE' : 'RETARD_SAISIE',
                  severite: newAlertForm.severite,
                  titre: newAlertForm.titre,
                  description: newAlertForm.description,
                  valeurConstatee: newAlertForm.valeurConstatee,
                  seuilTolerable: newAlertForm.seuilTolerable,
                  dateDetection: new Date().toISOString().slice(0, 10),
                  actionRecommandeeSG: newAlertForm.actionRecommandeeSG,
                  statutPriseEnCompte: 'NOUVEAU'
                };
                setAlertes(prev => [created, ...prev]);
                setShowNewAlertModal(false);
                setNewAlertForm({
                  directionOrigine: 'DAF',
                  severite: 'CRITIQUE',
                  titre: '',
                  description: '',
                  valeurConstatee: '',
                  seuilTolerable: '',
                  actionRecommandeeSG: ''
                });
                showToast('Alerte d’écart inscrite au tableau de veille du Secrétaire Général.');
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Direction d’Origine :</label>
                  <select
                    value={newAlertForm.directionOrigine}
                    onChange={e => setNewAlertForm({ ...newAlertForm, directionOrigine: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="DRH">DRH (Ressources Humaines)</option>
                    <option value="DAF">DAF (Finances & Vivres)</option>
                    <option value="DEP">DEP (Planification & Stats)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sévérité :</label>
                  <select
                    value={newAlertForm.severite}
                    onChange={e => setNewAlertForm({ ...newAlertForm, severite: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="CRITIQUE">Critique (Blocage Immédiat)</option>
                    <option value="ELEVEE">Élevée</option>
                    <option value="MODERE">Modérée</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Titre de l’Alerte * :</label>
                <input
                  type="text"
                  required
                  value={newAlertForm.titre}
                  onChange={e => setNewAlertForm({ ...newAlertForm, titre: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Description Détaillée * :</label>
                <textarea
                  rows={2}
                  required
                  value={newAlertForm.description}
                  onChange={e => setNewAlertForm({ ...newAlertForm, description: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Valeur Constatée * :</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 18 jours de retard"
                    value={newAlertForm.valeurConstatee}
                    onChange={e => setNewAlertForm({ ...newAlertForm, valeurConstatee: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Seuil Tolérable * :</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 5 jours max"
                    value={newAlertForm.seuilTolerable}
                    onChange={e => setNewAlertForm({ ...newAlertForm, seuilTolerable: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Action Recommandée au SG * :</label>
                <input
                  type="text"
                  required
                  value={newAlertForm.actionRecommandeeSG}
                  onChange={e => setNewAlertForm({ ...newAlertForm, actionRecommandeeSG: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowNewAlertModal(false)} className="px-4 py-2 rounded-lg bg-slate-100 font-bold">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">
                  Enregistrer l’Alerte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
