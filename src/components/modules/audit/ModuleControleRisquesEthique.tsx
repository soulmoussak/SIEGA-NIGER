/**
 * SIGEA-MEN Niger - Module 'Direction du Contrôle des Risques et Éthique' (DCRE)
 * Matrice des risques opérationnels inter-services,
 * Base de données sécurisée de signalement d'incidents éthiques pour les agents (canal d'alerte déontologique),
 * et Outils d'auto-évaluation de la culture organisationnelle par direction.
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Scale,
  Lock,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Search,
  Filter,
  Plus,
  ArrowRight,
  TrendingUp,
  Award,
  Clock,
  Eye,
  FileText,
  UserCheck,
  Download,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  RisquesEthiqueService,
  RisqueOperationnelInterServices,
  SignalementEthiqueAgent,
  AutoEvaluationCultureEthique
} from '../../../services/risquesEthiqueService';

interface ModuleControleRisquesEthiqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleControleRisquesEthique: React.FC<ModuleControleRisquesEthiqueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'MATRICE_RISQUES' | 'SIGNALEMENTS_ETHIQUE' | 'CULTURE_ORGANISATIONNELLE'>('MATRICE_RISQUES');

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('risque') || activeSubModule.includes('matrice')) {
      setActiveTab('MATRICE_RISQUES');
    } else if (activeSubModule.includes('signalement') || activeSubModule.includes('ethique') || activeSubModule.includes('alerte')) {
      setActiveTab('SIGNALEMENTS_ETHIQUE');
    } else if (activeSubModule.includes('culture') || activeSubModule.includes('auto') || activeSubModule.includes('transparence')) {
      setActiveTab('CULTURE_ORGANISATIONNELLE');
    }
  }, [activeSubModule]);

  // Données
  const [risques, setRisques] = useState<RisqueOperationnelInterServices[]>(() =>
    RisquesEthiqueService.getRisquesInterServices()
  );
  const [signalements, setSignalements] = useState<SignalementEthiqueAgent[]>(() =>
    RisquesEthiqueService.getSignalementsEthiques()
  );
  const [evaluations] = useState<AutoEvaluationCultureEthique[]>(() =>
    RisquesEthiqueService.getAutoEvaluationsCulture()
  );

  const [selectedDirectionFiltre, setSelectedDirectionFiltre] = useState<string>('TOUTES');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modales
  const [showSignalementModal, setShowSignalementModal] = useState(false);
  const [nouveauSignalement, setNouveauSignalement] = useState({
    directionConcernee: 'DRH',
    etablissementOuService: '',
    region: 'Niamey',
    categorieManquement: 'CONFLIT_INTERETS_MARCHES' as const,
    descriptionFaits: '',
    anonyme: true
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreerSignalement = (e: React.FormEvent) => {
    e.preventDefault();
    const created: SignalementEthiqueAgent = {
      id: `SIG-${Date.now()}`,
      numeroDossierSecret: `ETH-SEC-${Math.floor(Math.random() * 9000 + 1000)}`,
      dateSignalement: new Date().toISOString().replace('T', ' ').substring(0, 16),
      directionConcernee: nouveauSignalement.directionConcernee,
      etablissementOuService: nouveauSignalement.etablissementOuService || 'Service Central',
      region: nouveauSignalement.region,
      categorieManquement: nouveauSignalement.categorieManquement,
      descriptionFaits: nouveauSignalement.descriptionFaits,
      anonyme: nouveauSignalement.anonyme,
      statutEnquete: 'RECU_EN_VERIFICATION',
      elementsDePreuveFournis: ['Rapport initial déposé par l\'agent'],
      suiviRecommandations: 'Dossier transmis au bureau de déontologie pour examen préliminaire.'
    };

    RisquesEthiqueService.ajouterSignalement(created);
    setSignalements(RisquesEthiqueService.getSignalementsEthiques());
    setShowSignalementModal(false);
    showToast(`Signalement enregistré sous le code secret scellé : ${created.numeroDossierSecret}`);
  };

  const filteredRisques = risques.filter(r => {
    const matchDir = selectedDirectionFiltre === 'TOUTES' || (r.directionsImpactees as string[]).includes(selectedDirectionFiltre);
    const matchQ = r.intituleRisque.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   r.codeRisque.toLowerCase().includes(searchQuery.toLowerCase());
    return matchDir && matchQ;
  });

  return (
    <div className="space-y-6 p-4 sm:p-6 bg-slate-50 min-h-screen text-slate-800">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-fade-in text-xs font-bold border border-slate-700">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Direction du Contrôle des Risques & Déontologie
              </span>
              <span className="text-xs text-slate-300">Gouvernance & Intégrité Républicaine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <Scale className="w-8 h-8 text-indigo-400" />
              Direction du Contrôle des Risques et Éthique (DCRE)
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Cartographie dynamique des vulnérabilités opérationnelles inter-services (DRH, DAF, DEP, DREN), canal d'alerte déontologique hautement sécurisé pour les agents, et baromètre d'auto-évaluation de la culture organisationnelle.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowSignalementModal(true)}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              Signalement Déontologique Sécurisé
            </button>
            <button
              onClick={() => showToast('Rapport de synthèse Éthique & Risques exporté pour le Ministre.')}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition border border-white/15 flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Rapport Risques (PDF)
            </button>
          </div>
        </div>

        {/* 4 Indicateurs Clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4" />
              <span>Risques Cartographiés</span>
            </div>
            <div className="text-xl font-black text-white mt-1">{risques.length}</div>
            <p className="text-[10px] text-slate-300">
              {risques.filter(r => r.niveauRisque === 'CRITIQUE').length} critiques prioritaires
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-rose-300 text-xs font-semibold">
              <Lock className="w-4 h-4" />
              <span>Canal Déontologique</span>
            </div>
            <div className="text-xl font-black text-white mt-1">{signalements.length}</div>
            <p className="text-[10px] text-slate-300">Dossiers protégés & scellés</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
              <Award className="w-4 h-4" />
              <span>Indice Intégrité Moyen</span>
            </div>
            <div className="text-xl font-black text-white mt-1">
              {Math.round(evaluations.reduce((sum, e) => sum + e.noteGlobaleTransparence, 0) / evaluations.length)}/100
            </div>
            <p className="text-[10px] text-slate-300">Baromètre inter-directions</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Atténuation Opérationnelle</span>
            </div>
            <div className="text-xl font-black text-white mt-1">
              {risques.filter(r => r.statutMaitrise === 'MAITRISE' || r.statutMaitrise === 'EN_COURS_ATTENUATION').length} / {risques.length}
            </div>
            <p className="text-[10px] text-slate-300">Mesures correctives actives</p>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2">
        <div className="flex flex-wrap items-center gap-2 ">
          <button
            onClick={() => setActiveTab('MATRICE_RISQUES')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'MATRICE_RISQUES'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Matrice des Risques Inter-Services ({risques.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('SIGNALEMENTS_ETHIQUE')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'SIGNALEMENTS_ETHIQUE'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Base Déontologique & Signalements ({signalements.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('CULTURE_ORGANISATIONNELLE')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'CULTURE_ORGANISATIONNELLE'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Auto-Évaluation de la Culture ({evaluations.length} Directions)</span>
          </button>
        </div>

        {/* Filtres direction */}
        <div className="flex items-center gap-2">
          <select
            value={selectedDirectionFiltre}
            onChange={(e) => setSelectedDirectionFiltre(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
          >
            <option value="TOUTES">Toutes les directions</option>
            {['DRH', 'DAF', 'DEP', 'DREN', 'INSPECTION', 'LOGISTIQUE'].map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ONGLET 1 : MATRICE DES RISQUES INTER-SERVICES */}
      {activeTab === 'MATRICE_RISQUES' && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher un risque par code ou intitulé..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRisques.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 hover:border-indigo-300 transition">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {r.codeRisque}
                    </span>
                    <h4 className="text-sm font-black text-slate-900 mt-1">{r.intituleRisque}</h4>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                    r.niveauRisque === 'CRITIQUE' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                    r.niveauRisque === 'ELEVE' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                    'bg-blue-100 text-blue-800 border border-blue-300'
                  }`}>
                    {r.niveauRisque} ({r.scoreCriticite}/25)
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold block">Cause racine :</span>
                    <p className="text-slate-700 font-medium text-[11px]">{r.causeRacine}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-rose-50/50 border border-rose-100 space-y-1">
                    <span className="text-[10px] text-rose-700 font-bold block">Conséquences :</span>
                    <p className="text-slate-700 font-medium text-[11px]">{r.consequencesPotentielles}</p>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 font-bold block mb-1">Directions impliquées :</span>
                  <div className="flex flex-wrap gap-1">
                    {r.directionsImpactees.map(d => (
                      <span key={d} className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 text-[10px] font-bold">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-500 font-bold block mb-1">Mesures d'atténuation :</span>
                  <ul className="space-y-1 text-[11px] text-slate-700">
                    {r.mesuresAttenuation.map((m, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-600 font-bold">✓</span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between">
                    <span>Responsable : <strong>{r.responsableAttribution}</strong></span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold">{r.statutMaitrise.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 2 : BASE DE DONNÉES DÉONTOLOGIQUE */}
      {activeTab === 'SIGNALEMENTS_ETHIQUE' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Lock className="w-5 h-5 text-rose-600" />
                Registre Scellé des Signalements Déontologiques (Loi 2007-26)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Protection absolue de l'identité des agents déclarants. Tout accès est consigné dans le journal inaltérable WORM.
              </p>
            </div>
            <button
              onClick={() => setShowSignalementModal(true)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Nouveau Signalement Confidentiel
            </button>
          </div>

          <div className="space-y-3">
            {signalements.map((s) => (
              <div key={s.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700 font-mono font-black text-xs rounded-lg">
                      {s.numeroDossierSecret}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {s.dateSignalement} · {s.directionConcernee} · {s.etablissementOuService} ({s.region})
                    </span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    s.statutEnquete === 'SANCTION_PRONONCEE' ? 'bg-emerald-100 text-emerald-800' :
                    s.statutEnquete === 'COMMISSION_DISCIPLINE_SAISIE' ? 'bg-rose-100 text-rose-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {s.statutEnquete.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">Motif :</span>
                    <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 font-bold text-[11px] border border-rose-200">
                      {s.categorieManquement.replace(/_/g, ' ')}
                    </span>
                    {s.anonyme && (
                      <span className="text-[10px] text-slate-500 font-medium">· Source Anonymisée Sécurisée</span>
                    )}
                  </div>
                  <p className="text-slate-700 font-medium mt-1 leading-relaxed">{s.descriptionFaits}</p>
                </div>

                {s.suiviRecommandations && (
                  <div className="text-[11px] text-slate-600 flex items-center gap-2 pt-1 border-t border-slate-100">
                    <span className="font-bold text-indigo-700">Mesure adoptée :</span>
                    <span>{s.suiviRecommandations}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 3 : AUTO-ÉVALUATION DE LA CULTURE ORGANISATIONNELLE */}
      {activeTab === 'CULTURE_ORGANISATIONNELLE' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {evaluations.map((ev) => (
              <div key={ev.codeDirection} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {ev.codeDirection}
                    </span>
                    <h4 className="text-sm font-black text-slate-900 mt-1">{ev.nomDirection}</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-indigo-900">{ev.noteGlobaleTransparence}</span>
                    <span className="text-[10px] text-slate-400 block">/ 100</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-600 text-[11px]">
                      <span>Transparence de gestion :</span>
                      <strong className="text-slate-800">{ev.dimensions.transparenceGestion}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${ev.dimensions.transparenceGestion}%` }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-600 text-[11px]">
                      <span>Équité des nominations :</span>
                      <strong className="text-slate-800">{ev.dimensions.equiteNominations}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-teal-600 h-full rounded-full" style={{ width: `${ev.dimensions.equiteNominations}%` }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-600 text-[11px]">
                      <span>Adhésion charte déontologique :</span>
                      <strong className="text-slate-800">{ev.dimensions.adhesionCharteDeontologique}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${ev.dimensions.adhesionCharteDeontologique}%` }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-600 text-[11px]">
                      <span>Protection des lanceurs d'alerte :</span>
                      <strong className="text-slate-800">{ev.dimensions.protectionLanceursAlerte}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-600 h-full rounded-full" style={{ width: `${ev.dimensions.protectionLanceursAlerte}%` }} />
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2 text-[11px]">
                  <div>
                    <span className="font-bold text-emerald-800 block">Forces constatées :</span>
                    <ul className="text-slate-600 space-y-0.5 mt-0.5">
                      {ev.pointsForts.map((pf, idx) => (
                        <li key={idx}>✓ {pf}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="font-bold text-rose-800 block">Vulnérabilités à corriger :</span>
                    <ul className="text-slate-600 space-y-0.5 mt-0.5">
                      {ev.zonesDeVulnerabilite.map((zv, idx) => (
                        <li key={idx}>⚠ {zv}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL SIGNALEMENT CONFIDENTIEL */}
      {showSignalementModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Lock className="w-5 h-5 text-rose-600" />
                Signalement d'un Incident Déontologique
              </h3>
              <button
                onClick={() => setShowSignalementModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreerSignalement} className="space-y-3 text-xs">
              <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-800 text-[11px] leading-relaxed">
                <strong>Garantie légale d'anonymat :</strong> Vos informations sont protégées par le secret d'instruction déontologique et transmises directement au Secrétariat Général et à la commission d'éthique.
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Direction Concernée</label>
                  <select
                    value={nouveauSignalement.directionConcernee}
                    onChange={(e) => setNewSignalementDirection(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {['DRH', 'DAF', 'DEP', 'DREN', 'INSPECTION', 'LOGISTIQUE'].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région</label>
                  <select
                    value={nouveauSignalement.region}
                    onChange={(e) => setNouveauSignalement({ ...nouveauSignalement, region: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Service ou Établissement Concerné</label>
                <input
                  type="text"
                  required
                  placeholder="ex: DREN Maradi / Service de la Solde"
                  value={nouveauSignalement.etablissementOuService}
                  onChange={(e) => setNouveauSignalement({ ...nouveauSignalement, etablissementOuService: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Catégorie du Manquement</label>
                <select
                  value={nouveauSignalement.categorieManquement}
                  onChange={(e) => setNouveauSignalement({ ...nouveauSignalement, categorieManquement: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                >
                  <option value="MONNAYAGE_INSCRIPTION_OU_SERVICE">Monnayage d'inscription ou délivrance d'actes</option>
                  <option value="ABSENTEISME_ABUSIF_FONCTIONNAIRE">Absentéisme abusif et cumul d'emplois non autorisé</option>
                  <option value="CONFLIT_INTERETS_MARCHES">Conflit d'intérêts dans la passation des marchés scolaires</option>
                  <option value="HARCELEMENT_ABUS_POUVOIR">Harcèlement ou abus de pouvoir hiérarchique</option>
                  <option value="FRAUDE_EVALUATION_OU_EXAMEN">Fraude aux examens ou falsification de notes</option>
                  <option value="DETOURNEMENT_VIVRES_CANTINE">Détournement de vivres ou stocks de cantine</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description Circonstanciée des Faits</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Précisez les faits constatés, dates approximatives, et tout élément matériel..."
                  value={nouveauSignalement.descriptionFaits}
                  onChange={(e) => setNouveauSignalement({ ...nouveauSignalement, descriptionFaits: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="anonymeCheck"
                  checked={nouveauSignalement.anonyme}
                  onChange={(e) => setNouveauSignalement({ ...nouveauSignalement, anonyme: e.target.checked })}
                  className="rounded text-rose-600 focus:ring-0"
                />
                <label htmlFor="anonymeCheck" className="text-slate-700 font-bold text-[11px]">
                  Conserver l'anonymat strict (aucun nom attaché à la fiche de saisine)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSignalementModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black cursor-pointer shadow-sm"
                >
                  Sceller et Transmettre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  function setNewSignalementDirection(val: string) {
    setNouveauSignalement(prev => ({ ...prev, directionConcernee: val }));
  }
};
