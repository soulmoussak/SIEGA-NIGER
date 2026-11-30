/**
 * SIGEA-MEN Niger - Module 'Direction de la Mobilité et des Mutations' (DMM)
 * Formulaires de demande de mutation, algorithme de calcul de barème / points de carrière,
 * cartographie interactive des besoins en personnel et simulation automatique du mouvement national.
 */

import React, { useState } from 'react';
import {
  Compass,
  Users,
  MapPin,
  Sparkles,
  Calculator,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  Plus,
  ArrowRight,
  TrendingUp,
  Award,
  Building2,
  FileText,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  MobiliteMutationsService,
  DemandeMutationEnseignant,
  BesoinPersonnelRegion
} from '../../../services/mobiliteMutationsService';

interface ModuleMobiliteMutationsProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleMobiliteMutations: React.FC<ModuleMobiliteMutationsProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'DEMANDES' | 'ALGORITHME' | 'CARTOGRAPHIE_BESOINS'>('DEMANDES');

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('demande')) setActiveTab('DEMANDES');
    else if (activeSubModule.includes('algo') || activeSubModule.includes('bareme')) setActiveTab('ALGORITHME');
    else if (activeSubModule.includes('besoin') || activeSubModule.includes('carto')) setActiveTab('CARTOGRAPHIE_BESOINS');
  }, [activeSubModule]);

  // Données
  const [demandes, setDemandes] = useState<DemandeMutationEnseignant[]>(() => MobiliteMutationsService.getDemandes());
  const [besoins] = useState<BesoinPersonnelRegion[]>(() => MobiliteMutationsService.getBesoinsParRegion());

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Formulaire nouvelle demande
  const [showNouvelleDemandeModal, setShowNouvelleDemandeModal] = useState(false);
  const [newMatricule, setNewMatricule] = useState('ENS-2026-NIM-019');
  const [newNom, setNewNom] = useState(currentUser.prenom ? `${currentUser.prenom} ${currentUser.nom}` : 'Oumarou Ibrahim');
  const [newCorps, setNewCorps] = useState('Professeur de Collège (PC)');
  const [newDiscipline, setNewDiscipline] = useState('Mathématiques');
  const [newEtabActuel, setNewEtabActuel] = useState('CES Torodi');
  const [newRegionActuelle, setNewRegionActuelle] = useState('Tillabéri');
  const [newAncPoste, setNewAncPoste] = useState(3);
  const [newAncService, setNewAncService] = useState(7);
  const [newZoneDifficile, setNewZoneDifficile] = useState(3);
  const [newVoeu1, setNewVoeu1] = useState('Niamey');
  const [newVoeu2, setNewVoeu2] = useState('Dosso');
  const [newMotif, setNewMotif] = useState<DemandeMutationEnseignant['motifPrincipal']>('RAPPROCHEMENT_CONJOINT');
  const [newMatrimoniale, setNewMatrimoniale] = useState<DemandeMutationEnseignant['situationMatrimoniale']>('MARIE_AVEC_ENFANTS');
  const [newNbEnfants, setNewNbEnfants] = useState(2);
  const [newNotePeda, setNewNotePeda] = useState(16);

  const handleExecuterAlgo = () => {
    const res = MobiliteMutationsService.executerAlgorithmeAffectation();
    setDemandes(MobiliteMutationsService.getDemandes());
    showToast(`✓ Algorithme de barème national exécuté avec succès ! ${res.affectes} enseignants affectés sur leurs vœux.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-xl flex items-center gap-3 text-xs font-bold animate-fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bannière Direction de la Mobilité et des Mutations */}
      <div className="p-6 rounded-2xl bg-linear-to-r from-slate-900 via-teal-950 to-slate-900 text-white border border-teal-800/60 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-teal-500 text-slate-950 shadow-xs">
                Direction de la Mobilité et des Mutations (DMM)
              </span>
              <span className="text-xs text-teal-300">· Mouvement National des Enseignants</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2.5">
              <Compass className="w-7 h-7 text-teal-400" />
              Direction de la Mobilité & Mutations des Personnels
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Gestion transparente et équitable des mouvements du personnel enseignant. Formulaires de candidatures dématérialisés, algorithme d'affectation automatique fondé sur le barème national des points de carrière et cartographie des postes vacants par académie.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
            <button
              onClick={() => setShowNouvelleDemandeModal(true)}
              className="px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-slate-950 rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Déposer une Demande de Mutation
            </button>
            <button
              onClick={handleExecuterAlgo}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs flex items-center gap-2 border border-white/20 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              Lancer l'Algorithme d'Affectation
            </button>
          </div>
        </div>

        {/* Chiffres clés Mobilité */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 text-xs">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[10px] uppercase font-bold text-slate-400">Demandes Reçues</span>
            <p className="text-2xl font-black text-white mt-0.5">{demandes.length}</p>
            <span className="text-[10px] text-teal-300">Mouvement 2026</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-[10px] uppercase font-bold text-emerald-300">Propositions Algorithme</span>
            <p className="text-2xl font-black text-emerald-400 mt-0.5">
              {demandes.filter(d => d.statutDemande === 'TRAITEE_ALGORITHME' || d.statutDemande === 'VALIDEE_CAP').length}
            </p>
            <span className="text-[10px] text-emerald-300 font-semibold">Vœux 1 & 2 satisfaits</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <span className="text-[10px] uppercase font-bold text-amber-300">Barème Max Constaté</span>
            <p className="text-2xl font-black text-amber-300 mt-0.5">
              {Math.max(...demandes.map(d => d.pointsBaremeCalcules.totalPoints))} pts
            </p>
            <span className="text-[10px] text-amber-200">Zone difficile bonifiée</span>
          </div>

          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <span className="text-[10px] uppercase font-bold text-blue-300">Postes Vacants Ouverts</span>
            <p className="text-2xl font-black text-blue-300 mt-0.5">
              {besoins.reduce((acc, b) => acc + b.nombrePostesVacants, 0)}
            </p>
            <span className="text-[10px] text-blue-200">Répartis sur 8 académies</span>
          </div>
        </div>
      </div>

      {/* Navigation des sous-modules */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('DEMANDES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'DEMANDES'
              ? 'border-teal-600 text-teal-700 bg-teal-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4 text-teal-600" />
          <span>1. Demandes de Mutation ({demandes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ALGORITHME')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ALGORITHME'
              ? 'border-teal-600 text-teal-700 bg-teal-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calculator className="w-4 h-4 text-amber-600" />
          <span>2. Algorithme des Points de Carrière & Simulation</span>
        </button>

        <button
          onClick={() => setActiveTab('CARTOGRAPHIE_BESOINS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CARTOGRAPHIE_BESOINS'
              ? 'border-teal-600 text-teal-700 bg-teal-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MapPin className="w-4 h-4 text-emerald-600" />
          <span>3. Cartographie Interactive des Besoins par Académie</span>
        </button>
      </div>

      {/* ONGLET 1 : DEMANDES DE MUTATION */}
      {activeTab === 'DEMANDES' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-teal-600" />
                  Dossiers de Candidature au Mouvement National
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Liste des demandes avec calcul transparent du barème officiel et vérification administrative.
                </p>
              </div>

              <button
                onClick={() => setShowNouvelleDemandeModal(true)}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Nouvelle Demande
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Enseignant & Matricule</th>
                    <th className="p-3">Discipline & Poste Actuel</th>
                    <th className="p-3">Motif Principal</th>
                    <th className="p-3 text-center">Points Barème</th>
                    <th className="p-3">Vœux Émis</th>
                    <th className="p-3">Affectation Proposée</th>
                    <th className="p-3 text-center">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {demandes.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 font-semibold text-slate-900">
                        <div>{item.nomComplet}</div>
                        <div className="font-mono text-[11px] text-slate-500">{item.matricule}</div>
                      </td>
                      <td className="p-3 text-slate-700">
                        <div className="font-bold">{item.specialiteDiscipline}</div>
                        <span className="text-[11px] text-slate-500">{item.etablissementActuel} ({item.regionActuelle})</span>
                      </td>
                      <td className="p-3 text-slate-700">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800">
                          {item.motifPrincipal.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">
                          {item.pointsBaremeCalcules.totalPoints} pts
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="space-y-0.5 text-[11px]">
                          {item.vœuxDestinations.map(v => (
                            <div key={v.rang} className="text-slate-600">
                              <span className="font-bold text-slate-800">#{v.rang} :</span> {v.region}
                              {v.etablissementPrefere && ` (${v.etablissementPrefere})`}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-3">
                        {item.affectationProposee ? (
                          <div className="text-emerald-800 font-bold text-[11px] bg-emerald-50 p-1.5 rounded border border-emerald-200">
                            ✓ {item.affectationProposee.etablissement} ({item.affectationProposee.region})
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">En attente algorithme</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          item.statutDemande === 'VALIDEE_CAP'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : item.statutDemande === 'TRAITEE_ALGORITHME'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {item.statutDemande.replace(/_/g, ' ')}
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

      {/* ONGLET 2 : ALGORITHME DES POINTS DE CARRIÈRE */}
      {activeTab === 'ALGORITHME' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-amber-600" />
                Formule Officielle de Calcul des Points de Carrière (Barème National)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Conforme aux directives du Ministère : valorisation de l'ancienneté, des séjours en zones difficiles ou de conflit, et de la situation familiale.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <strong className="text-slate-900 block font-bold">1. Ancienneté & Échelon :</strong>
                <p className="text-slate-600">2 points par année de service général effectif.</p>
                <p className="text-slate-600">3 points par année d'exercice dans le poste actuel.</p>
              </div>

              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
                <strong className="text-rose-900 block font-bold">2. Bonification Zone Difficile :</strong>
                <p className="text-rose-800 font-semibold">+ 5 points par an dans les communes de Tillabéri, Diffa ou zone pastorale enclavée.</p>
              </div>

              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-1.5">
                <strong className="text-teal-900 block font-bold">3. Situation Familiale & Note :</strong>
                <p className="text-teal-800">+ 20 points pour rapprochement de conjoint certifié.</p>
                <p className="text-teal-800">+ 4 points par enfant à charge (max 24 pts).</p>
                <p className="text-teal-800">Note pédagogique convertie (Note / 20 &times; 2 pts).</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <strong className="text-amber-950 block">Exécuter la Simulation Nationale du Mouvement :</strong>
                <span className="text-amber-800 text-[11px]">
                  L'algorithme apparie automatiquement le barème le plus élevé avec le vœu 1, puis le vœu 2 en fonction des places déclarées par les DRENs.
                </span>
              </div>
              <button
                onClick={handleExecuterAlgo}
                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs shrink-0 cursor-pointer shadow-xs"
              >
                Lancer la Répartition Automatique
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : CARTOGRAPHIE DES BESOINS PAR ACADÉMIE */}
      {activeTab === 'CARTOGRAPHIE_BESOINS' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                Cartographie des Postes Vacants & Besoins en Personnel par Académie
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Recensement des postes déclarés vacants par les inspections territoriales pour guider les choix des candidats.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {besoins.map(reg => (
                <div key={reg.region} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-bold text-sm text-slate-900">{reg.region}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">
                      {reg.nombrePostesVacants} postes vacants
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <span className="font-bold text-slate-700 block text-[11px]">Disciplines sous tension :</span>
                    {reg.disciplinesPrioritaires.map((d, i) => (
                      <div key={i} className="flex justify-between text-slate-600">
                        <span>{d.discipline}</span>
                        <strong className="text-slate-800">{d.vacants} postes</strong>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Couverture besoins :</span>
                    <span className="font-bold text-emerald-700">{reg.tauxCouvertureBesoinsPct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Nouvelle Demande de Mutation */}
      {showNouvelleDemandeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-teal-600" />
                Candidature au Mouvement National des Mutations
              </h3>
              <button onClick={() => setShowNouvelleDemandeModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const bareme = MobiliteMutationsService.calculerBareme({
                  ancienneteService: Number(newAncService),
                  anciennetePoste: Number(newAncPoste),
                  anneesZoneDifficile: Number(newZoneDifficile),
                  motif: newMotif,
                  nbEnfants: Number(newNbEnfants),
                  notePedagogique: Number(newNotePeda)
                });

                MobiliteMutationsService.soumettreDemande({
                  matricule: newMatricule,
                  nomComplet: newNom,
                  corps: newCorps,
                  specialiteDiscipline: newDiscipline,
                  etablissementActuel: newEtabActuel,
                  regionActuelle: newRegionActuelle,
                  anciennetePosteActuelAnnees: Number(newAncPoste),
                  ancienneteGeneraleServiceAnnees: Number(newAncService),
                  vœuxDestinations: [
                    { rang: 1, region: newVoeu1 },
                    { rang: 2, region: newVoeu2 }
                  ],
                  motifPrincipal: newMotif,
                  situationMatrimoniale: newMatrimoniale,
                  pointsBaremeCalcules: bareme
                });

                setDemandes(MobiliteMutationsService.getDemandes());
                setShowNouvelleDemandeModal(false);
                showToast(`✓ Demande enregistrée avec succès ! Barème total calculé : ${bareme.totalPoints} points.`);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Matricule :</label>
                  <input
                    type="text"
                    required
                    value={newMatricule}
                    onChange={e => setNewMatricule(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom & Prénom :</label>
                  <input
                    type="text"
                    required
                    value={newNom}
                    onChange={e => setNewNom(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discipline :</label>
                  <input
                    type="text"
                    required
                    value={newDiscipline}
                    onChange={e => setNewDiscipline(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Établissement Actuel :</label>
                  <input
                    type="text"
                    required
                    value={newEtabActuel}
                    onChange={e => setNewEtabActuel(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Anc. Service (ans) :</label>
                  <input
                    type="number"
                    min={0}
                    value={newAncService}
                    onChange={e => setNewAncService(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Anc. Poste (ans) :</label>
                  <input
                    type="number"
                    min={0}
                    value={newAncPoste}
                    onChange={e => setNewAncPoste(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Zone Difficile :</label>
                  <input
                    type="number"
                    min={0}
                    value={newZoneDifficile}
                    onChange={e => setNewZoneDifficile(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Vœu N° 1 :</label>
                  <select
                    value={newVoeu1}
                    onChange={e => setNewVoeu1(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Vœu N° 2 :</label>
                  <select
                    value={newVoeu2}
                    onChange={e => setNewVoeu2(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Dosso">Dosso</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Niamey">Niamey</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Motif Principal :</label>
                  <select
                    value={newMotif}
                    onChange={e => setNewMotif(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="RAPPROCHEMENT_CONJOINT">Rapprochement de Conjoint (+20 pts)</option>
                    <option value="FIN_SEJOUR_ZONE_DIFFICILE">Fin de séjour zone difficile</option>
                    <option value="RAISON_MEDICALE">Raison médicale</option>
                    <option value="CONVENANCE_PERSONNELLE">Convenance personnelle</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Enfants à charge :</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={newNbEnfants}
                    onChange={e => setNewNbEnfants(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNouvelleDemandeModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer shadow-xs"
                >
                  Calculer le Barème & Valider
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
