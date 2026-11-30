/**
 * SIGEA-MEN Niger - Module 'Direction de la Police et de la Protection Scolaire' (DPPS)
 * / 'Direction de la Protection et Sûreté Scolaire'
 * 
 * Surveillance, gestion des incidents sécuritaires en milieu scolaire,
 * Coordination des interventions d'urgence avec les Forces de Défense et de Sécurité (FDS),
 * Formulaires de signalement en temps réel pour directeurs d'établissements,
 * Base de données des agents de sécurité, patrouilles programmées,
 * Cartographie des zones de vulnérabilité et workflow d'alerte immédiate vers le Secrétariat Général.
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Radio,
  PhoneCall,
  MapPin,
  Clock,
  CheckCircle2,
  Users,
  Search,
  Filter,
  Plus,
  Send,
  Building2,
  Calendar,
  Eye,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  ProtectionSureteScolaireService,
  IncidentSecuritaireScolaire,
  AgentSecuriteScolaire,
  PatrouilleProgrammee,
  ZoneVulnerabiliteScolaire
} from '../../../services/protectionSureteScolaireService';

interface ModulePoliceProtectionScolaireProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModulePoliceProtectionScolaire: React.FC<ModulePoliceProtectionScolaireProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'INCIDENTS' | 'ALERTES_FDS' | 'AGENTS_SECURITE' | 'PATROUILLES' | 'VULNERABILITES'>('INCIDENTS');

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('incident') || activeSubModule.includes('signalement')) setActiveTab('INCIDENTS');
    else if (activeSubModule.includes('alerte') || activeSubModule.includes('urgence') || activeSubModule.includes('fds')) setActiveTab('ALERTES_FDS');
    else if (activeSubModule.includes('agent') || activeSubModule.includes('vigile')) setActiveTab('AGENTS_SECURITE');
    else if (activeSubModule.includes('patrouille') || activeSubModule.includes('ronde')) setActiveTab('PATROUILLES');
    else if (activeSubModule.includes('vulnerabilite') || activeSubModule.includes('zone')) setActiveTab('VULNERABILITES');
  }, [activeSubModule]);

  // Données
  const [incidents, setIncidents] = useState<IncidentSecuritaireScolaire[]>(() => ProtectionSureteScolaireService.getIncidents());
  const [agents] = useState<AgentSecuriteScolaire[]>(() => ProtectionSureteScolaireService.getAgents());
  const [patrouilles] = useState<PatrouilleProgrammee[]>(() => ProtectionSureteScolaireService.getPatrouilles());
  const [zones] = useState<ZoneVulnerabiliteScolaire[]>(() => ProtectionSureteScolaireService.getZonesVulnerabilite());

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Modal Signalement Incident par Directeur
  const [showSignalementModal, setShowSignalementModal] = useState(false);
  const [newEtablissement, setNewEtablissement] = useState('École Primaire Torodi 2');
  const [newRegion, setNewRegion] = useState<IncidentSecuritaireScolaire['region']>('Tillabéri');
  const [newCommune, setNewCommune] = useState('Torodi');
  const [newType, setNewType] = useState<IncidentSecuritaireScolaire['typeIncident']>('INTRUSION_ARMÉE');
  const [newUrgence, setNewUrgence] = useState<IncidentSecuritaireScolaire['niveauUrgence']>('ROUGE_EXTREME');
  const [newDesc, setNewDesc] = useState('');
  const [newDeclarant, setNewDeclarant] = useState(currentUser.prenom ? `${currentUser.prenom} ${currentUser.nom}` : 'Directeur d\'école');
  const [newContact, setNewContact] = useState('+227 96 11 22 33');

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-rose-600 text-white rounded-xl shadow-xl flex items-center gap-3 text-xs font-bold animate-fade-in">
          <AlertTriangle className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bannière Sûreté & Protection Scolaire (Contraste Adaptatif Clair/Sombre/OS) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-rose-200 dark:border-rose-900/60 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
              <span>DIRECTION DE LA POLICE ET DE LA PROTECTION SCOLAIRE (DPPS)</span>
              <span>·</span>
              <span>Coordination FDS &amp; Secrétariat Général MEN</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2.5 text-slate-900 dark:text-white">
              <ShieldAlert className="w-7 h-7 text-rose-600 dark:text-rose-400 shrink-0" />
              Direction de la Police et de la Protection Scolaire
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Surveillance et gestion en temps réel des incidents sécuritaires en milieu scolaire. Coordination opérationnelle d'urgence avec les Forces de Défense et de Sécurité (Police, Gendarmerie, Garde Nationale, Sapeurs-Pompiers) et remontée directe vers le Secrétariat Général.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-center shrink-0">
            <button
              onClick={() => setShowSignalementModal(true)}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-sm transition cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              Signaler un Incident en Temps Réel
            </button>
          </div>
        </div>

        {/* Chiffres clés Sécurité */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Incidents Notifiés</span>
            <p className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{incidents.length}</p>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">100% transmis au SG</span>
          </div>

          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
            <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-300">Alertes Rouges Actives</span>
            <p className="text-2xl font-black font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-0.5">
              {incidents.filter(i => i.niveauUrgence === 'ROUGE_EXTREME' && i.statutIntervention !== 'CLOTURE_RAPPORT_TRANSMIS').length}
            </p>
            <span className="text-[10px] text-rose-700 dark:text-rose-300 font-semibold">Forces déployées</span>
          </div>

          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
            <span className="text-[10px] uppercase font-bold text-indigo-700 dark:text-indigo-300">Agents &amp; Vigiles Recensés</span>
            <p className="text-2xl font-black font-mono tabular-nums text-indigo-700 dark:text-indigo-300 mt-0.5">{agents.length}</p>
            <span className="text-[10px] text-indigo-700 dark:text-indigo-300">En poste dans les écoles</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
            <span className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-300">Patrouilles Programmées</span>
            <p className="text-2xl font-black font-mono tabular-nums text-amber-700 dark:text-amber-300 mt-0.5">{patrouilles.length}</p>
            <span className="text-[10px] text-amber-800 dark:text-amber-300">Rondes FDS coordonnées</span>
          </div>
        </div>
      </div>

      {/* Navigation des sous-modules */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('INCIDENTS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'INCIDENTS'
              ? 'border-rose-600 text-rose-700 bg-rose-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          <span>1. Suivi des Incidents Sécuritaires ({incidents.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ALERTES_FDS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ALERTES_FDS'
              ? 'border-rose-600 text-rose-700 bg-rose-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Radio className="w-4 h-4 text-amber-600" />
          <span>2. Workflow Coordonné avec les FDS & SG</span>
        </button>

        <button
          onClick={() => setActiveTab('AGENTS_SECURITE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'AGENTS_SECURITE'
              ? 'border-rose-600 text-rose-700 bg-rose-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4 text-indigo-600" />
          <span>3. Base de Données des Agents de Sécurité ({agents.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('PATROUILLES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'PATROUILLES'
              ? 'border-rose-600 text-rose-700 bg-rose-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4 text-blue-600" />
          <span>4. Patrouilles Programmées ({patrouilles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('VULNERABILITES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'VULNERABILITES'
              ? 'border-rose-600 text-rose-700 bg-rose-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MapPin className="w-4 h-4 text-emerald-600" />
          <span>5. Cartographie des Zones de Vulnérabilité</span>
        </button>
      </div>

      {/* ONGLET 1 : SUIVI DES INCIDENTS SÉCURITAIRES */}
      {activeTab === 'INCIDENTS' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                  Signalements d'Incidents en Milieu Scolaire
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Remontées en temps réel transmises par les directeurs d'écoles avec niveau d'alerte et géolocalisation.
                </p>
              </div>

              <button
                onClick={() => setShowSignalementModal(true)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Nouveau Signalement
              </button>
            </div>

            <div className="space-y-4">
              {incidents.map(inc => (
                <div
                  key={inc.id}
                  className={`p-5 rounded-2xl border transition-all space-y-4 ${
                    inc.niveauUrgence === 'ROUGE_EXTREME'
                      ? 'bg-rose-50/40 border-rose-300'
                      : 'bg-slate-50/50 border-slate-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-theme-accent-soft text-theme-accent border border-current/20">
                        {inc.codeSignalement}
                      </span>
                      <span className="font-bold text-slate-900 text-xs">
                        {inc.etablissement} ({inc.commune}, {inc.region})
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">
                        {inc.typeIncident.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">{inc.dateHeure}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        inc.niveauUrgence === 'ROUGE_EXTREME'
                          ? 'bg-rose-600 text-white animate-pulse'
                          : inc.niveauUrgence === 'ORANGE_ELEVEE'
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-yellow-400 text-slate-900'
                      }`}>
                        {inc.niveauUrgence.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-800 leading-relaxed font-medium">
                    {inc.descriptionFaits}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs p-3 rounded-xl bg-white border border-slate-200">
                    <div>
                      <span className="text-slate-500 block">Déclarant :</span>
                      <span className="font-bold text-slate-800">{inc.declarantNom} ({inc.declarantFonction})</span>
                      <span className="block font-mono text-[11px] text-slate-500">{inc.contactUrgence}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 block">Force Engagée :</span>
                      <span className="font-bold text-indigo-900">
                        {inc.forceInterventionMobilisee ? inc.forceInterventionMobilisee.replace(/_/g, ' ') : 'En cours d\'affectation'}
                      </span>
                      {inc.delaiReponseMinutes && (
                        <span className="block text-[11px] text-emerald-700 font-semibold">
                          Délai d'intervention : {inc.delaiReponseMinutes} min
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-slate-500 block">Statut Sécurisation :</span>
                      <span className="font-bold text-slate-800">
                        {inc.statutIntervention.replace(/_/g, ' ')}
                      </span>
                      <span className="block text-[10px] text-emerald-600 font-semibold">
                        ✓ Transmis immédiatement au Secrétariat Général
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : WORKFLOW COORDONNÉ FDS & SG */}
      {activeTab === 'ALERTES_FDS' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Radio className="w-5 h-5 text-amber-600" />
                Protocole d'Intervention Rapide Conjointe MEN - Forces de Sécurité
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Acheminement automatique des alertes vers les postes de police, brigades de gendarmerie et escadrons territoriaux de la Garde Nationale.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold mx-auto mb-2">
                  1
                </div>
                <strong className="text-slate-900 block">Signalement Directeur</strong>
                <p className="text-slate-600 text-[11px]">Directeur d'école émet l'alerte avec code d'urgence.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold mx-auto mb-2">
                  2
                </div>
                <strong className="text-slate-900 block">Routage FDS & SG</strong>
                <p className="text-slate-600 text-[11px]">Notification instantanée au commissariat/brigade et SG.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center font-bold mx-auto mb-2">
                  3
                </div>
                <strong className="text-slate-900 block">Déploiement Unités</strong>
                <p className="text-slate-600 text-[11px]">Envoi de la patrouille la plus proche (délai cible &lt; 15 min).</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mx-auto mb-2">
                  4
                </div>
                <strong className="text-slate-900 block">Sécurisation & Clôture</strong>
                <p className="text-slate-600 text-[11px]">Rapport d'intervention certifié archivé dans SIGEA.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : BASE DE DONNÉES DES AGENTS DE SÉCURITÉ */}
      {activeTab === 'AGENTS_SECURITE' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-600" />
                Répertoire National des Agents de Sécurité Scolaire & Vigiles
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Registre des personnels assermentés, réservistes et agents de gardiennage affectés aux établissements.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Matricule & Nom</th>
                    <th className="p-3">Type d'Agent</th>
                    <th className="p-3">Établissement & Région</th>
                    <th className="p-3">Habilitation</th>
                    <th className="p-3">Contact Téléphonique</th>
                    <th className="p-3 text-center">Statut Poste</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {agents.map(ag => (
                    <tr key={ag.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 font-semibold text-slate-900">
                        <div>{ag.nomComplet}</div>
                        <div className="font-mono text-[11px] text-slate-500">{ag.matriculeSecurite}</div>
                      </td>
                      <td className="p-3 text-slate-700">
                        <span className="font-bold">{ag.typeAgent.replace(/_/g, ' ')}</span>
                        {ag.compagnieGardiennage && (
                          <span className="block text-[10px] text-slate-400">{ag.compagnieGardiennage}</span>
                        )}
                      </td>
                      <td className="p-3 text-slate-700">
                        <div>{ag.etablissementAffecte}</div>
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-medium">
                          {ag.region}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                          {ag.habilitationNiveau.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-700">{ag.telephone}</td>
                      <td className="p-3 text-center">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          ✓ En Poste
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

      {/* ONGLET 4 : PATROUILLES PROGRAMMÉES */}
      {activeTab === 'PATROUILLES' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                Planning des Rondes & Patrouilles de Sécurité Scolaire
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Planification concertée entre les chefs d'établissement et les commandements locaux de Police et Gendarmerie.
              </p>
            </div>

            <div className="space-y-4">
              {patrouilles.map(pat => (
                <div key={pat.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-600 text-white">
                        {pat.codePatrouille}
                      </span>
                      <span className="font-bold text-xs text-slate-900">{pat.uniteResponsable}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">Date : {pat.datePrevue} ({pat.plageHoraire})</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        pat.statut === 'EFFECTUEE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : pat.statut === 'EN_COURS'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {pat.statut.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600">
                    <strong>Établissements couverts :</strong> {pat.secteurEtablissements.join(' · ')}
                  </div>

                  {pat.observationsChefPatrouille && (
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
                      <strong>Observation chef de patrouille :</strong> {pat.observationsChefPatrouille}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 5 : CARTOGRAPHIE DES ZONES DE VULNÉRABILITÉ */}
      {activeTab === 'VULNERABILITES' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                Cartographie des Zones de Vulnérabilité Scolaire par Région
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Évaluation de l'exposition au risque et taux de sécurisation physique des infrastructures scolaires.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {zones.map(zn => (
                <div key={zn.region} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-bold text-sm text-slate-900">{zn.region}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                      zn.niveauMenaceGlobale === 'ROUGE'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : zn.niveauMenaceGlobale === 'ORANGE'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}>
                      Niveau {zn.niveauMenaceGlobale}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    <div>Établissements : <strong>{zn.nombreEtablissementsZone}</strong></div>
                    <div>Clôtures sécurisées : <strong>{zn.nombreCloturesSecurisees}</strong></div>
                    <div>Couverture gardiennage : <strong>{zn.tauxCouvertureGardiennage}%</strong></div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 space-y-1">
                    <span className="font-bold block text-slate-700">Points chauds surveillés :</span>
                    <div className="flex flex-wrap gap-1">
                      {zn.pointsChauds.map((pt, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px]">
                          {pt}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Signalement Incident Temps Réel */}
      {showSignalementModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-rose-950 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                Signalement d'Urgence Sécuritaire en Milieu Scolaire
              </h3>
              <button onClick={() => setShowSignalementModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                ProtectionSureteScolaireService.enregistrerIncident({
                  etablissement: newEtablissement,
                  region: newRegion,
                  commune: newCommune,
                  typeIncident: newType,
                  niveauUrgence: newUrgence,
                  descriptionFaits: newDesc,
                  victimesSignalees: { blesses: 0, deces: 0, traumatises: 0 },
                  declarantNom: newDeclarant,
                  declarantFonction: 'Directeur d\'école',
                  contactUrgence: newContact
                });
                setIncidents(ProtectionSureteScolaireService.getIncidents());
                setShowSignalementModal(false);
                setNewDesc('');
                showToast(`✓ Alerte d'urgence émise ! Notification transmise instantanément au commissariat/brigade et au Secrétariat Général MEN !`);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Établissement :</label>
                  <input
                    type="text"
                    required
                    value={newEtablissement}
                    onChange={e => setNewEtablissement(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région :</label>
                  <select
                    value={newRegion}
                    onChange={e => setNewRegion(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Niamey">Niamey</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Type d'Incident :</label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white font-bold text-rose-800"
                  >
                    <option value="INTRUSION_ARMÉE">Intrusion Armée / Menace directe</option>
                    <option value="TENSION_COMMUNAUTAIRE">Tension Communautaire / Rixe</option>
                    <option value="VOL_DEGRADATION_VANDALISME">Vandalisme / Effraction</option>
                    <option value="MENACE_ENGIN_EXPLOSIF">Suspicion Engin Explosif</option>
                    <option value="INCENDIE_VOLONTAIRE">Incendie / Destruction</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Niveau d'Urgence :</label>
                  <select
                    value={newUrgence}
                    onChange={e => setNewUrgence(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white font-black text-rose-600"
                  >
                    <option value="ROUGE_EXTREME">ROUGE - Intervention Immédiate</option>
                    <option value="ORANGE_ELEVEE">ORANGE - Déploiement Rapide</option>
                    <option value="JAUNE_MODEREE">JAUNE - Surveillance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description Circonstanciée des Faits :</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Décrivez les faits, les individus suspects, les mesures prises sur place..."
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom du Déclarant :</label>
                  <input
                    type="text"
                    required
                    value={newDeclarant}
                    onChange={e => setNewDeclarant(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Contact Téléphonique Direct :</label>
                  <input
                    type="text"
                    required
                    value={newContact}
                    onChange={e => setNewContact(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSignalementModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg cursor-pointer shadow-xs"
                >
                  Déclencher l'Alerte FDS & SG
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
