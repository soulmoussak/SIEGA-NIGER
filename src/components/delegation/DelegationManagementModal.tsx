/**
 * SIGEA-MEN Niger - Console de Gestion des Délégations d'Autorité & Équipe
 * Applique la règle républicaine :
 * « Une information ne peut être modifiée que par son créateur,
 *   mais il peut déléguer l'autorisation de modification ou de validation à son équipe. »
 */

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Users, 
  UserCheck, 
  Calendar, 
  Plus, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  Lock, 
  Award, 
  FileText,
  Clock,
  Key
} from 'lucide-react';
import { SIGEAUser, DelegationAutorisation, TypePouvoirDelegue, PerimetreDelegation } from '../../types/sigea';
import { DelegationEngine } from '../../services/delegationEngine';
import { PRESET_USERS } from '../../data/masterData';

interface DelegationManagementModalProps {
  currentUser: SIGEAUser;
  isOpen: boolean;
  onClose: () => void;
}

export const DelegationManagementModal: React.FC<DelegationManagementModalProps> = ({
  currentUser,
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'ACCORDEES' | 'RECUES' | 'NOUVELLE'>('ACCORDEES');
  const [delegations, setDelegations] = useState<DelegationAutorisation[]>(
    DelegationEngine.getToutesDelegations()
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  // Formulaire nouvelle délégation
  const [selectedDelegataireId, setSelectedDelegataireId] = useState<string>(PRESET_USERS[1]?.id || '');
  const [typePouvoir, setTypePouvoir] = useState<TypePouvoirDelegue>('MODIFICATION');
  const [perimetre, setPerimetre] = useState<PerimetreDelegation>('TOUT');
  const [motif, setMotif] = useState<string>('Délégation de gestion opérationnelle et saisie des données au sein de l\'équipe');
  const [dateFin, setDateFin] = useState<string>(
    new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  if (!isOpen) return null;

  const accordees = delegations.filter(d => d.createurId === currentUser.id);
  const recues = delegations.filter(d => d.delegataireId === currentUser.id || d.delegataireRole === currentUser.role);

  // Collègues éligibles à la délégation dans l'équipe
  const teamEligibleUsers = PRESET_USERS.filter(u => u.id !== currentUser.id);

  const handleCreateDelegation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const targetUser = PRESET_USERS.find(u => u.id === selectedDelegataireId) || teamEligibleUsers[0];
      
      const newDel = await DelegationEngine.octroyerDelegation({
        createur: currentUser,
        delegataireId: targetUser.id,
        delegataireNom: `${targetUser.prenom} ${targetUser.nom}`,
        delegataireRole: targetUser.role,
        delegataireMatricule: targetUser.matricule,
        typePouvoir,
        perimetre,
        motif,
        dateDebut: new Date().toISOString(),
        dateFin: new Date(dateFin).toISOString()
      });

      setDelegations([...DelegationEngine.getToutesDelegations()]);
      setFeedback(`Mandat de délégation N° ${newDel.id} octroyé avec succès à ${newDel.delegataireNom} !`);
      setActiveTab('ACCORDEES');
      setTimeout(() => setFeedback(null), 4000);
    } catch (err) {
      console.error(err);
      setFeedback("Erreur lors de l'enregistrement de la délégation.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir révoquer immédiatement cette délégation d'autorité ?")) return;
    
    const success = await DelegationEngine.revoquerDelegation(id, currentUser);
    if (success) {
      setDelegations([...DelegationEngine.getToutesDelegations()]);
      setFeedback(`La délégation N° ${id} a été révoquée immédiatement avec mention au registre WORM.`);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Ruban officiel tricolore */}
        <div className="flex h-1.5 w-full">
          <div className="bg-amber-600 flex-1" />
          <div className="bg-white flex-1" />
          <div className="bg-emerald-600 flex-1" />
        </div>

        {/* Header Modal */}
        <div className="bg-emerald-800 dark:bg-slate-800 text-white p-5 flex items-center justify-between border-b border-emerald-900 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-600 rounded-xl text-white">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-amber-200 font-bold uppercase tracking-wider">
                Gouvernance Souveraine · Titre II & VIII CCT
              </div>
              <h3 className="text-base font-black text-white">
                Paternité des Données & Délégations d'Équipe
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-emerald-100 hover:text-white p-1.5 rounded-lg hover:bg-emerald-700/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Bandeau de Règle Fondamentale */}
        <div className="p-3.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong>Règle de Paternité & Mandat d'Équipe :</strong> « Une information ne peut être modifiée que par son créateur d'origine. Toutefois, le créateur peut habiliter formellement un membre de son équipe via une délégation de modification ou de validation horodatée et opposable. »
          </div>
        </div>

        {/* Feedback message */}
        {feedback && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center justify-between shadow-2xs">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {feedback}
            </span>
          </div>
        )}

        {/* Onglets */}
        <div className="px-6 pt-4 flex items-center gap-2 border-b border-slate-200 bg-slate-50/50">
          <button
            type="button"
            onClick={() => setActiveTab('ACCORDEES')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'ACCORDEES'
                ? 'border-amber-600 text-amber-950 bg-white rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Délégations Accordées ({accordees.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('RECUES')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'RECUES'
                ? 'border-emerald-600 text-emerald-950 bg-white rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            <span>Mandats Reçus de l'Équipe ({recues.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('NOUVELLE')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'NOUVELLE'
                ? 'border-amber-600 text-amber-950 bg-white rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-amber-600" />
            <span>Octroyer un Mandat</span>
          </button>
        </div>

        {/* Corps des onglets */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          {/* 1. DÉLÉGATIONS ACCORDÉES */}
          {activeTab === 'ACCORDEES' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-slate-600">
                <span>Collaborateurs que vous avez habilités à modifier ou valider vos données :</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('NOUVELLE')}
                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                >
                  <Plus className="w-3 h-3" /> Nouveau mandat
                </button>
              </div>

              {accordees.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-500">
                  <Lock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="font-bold">Aucune délégation active accordée pour le moment.</p>
                  <p className="text-[11px] mt-1">Vous êtes le seul habilité à modifier l'ensemble de vos données créées.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {accordees.map(d => (
                    <div 
                      key={d.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 text-sm">{d.delegataireNom}</span>
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {d.delegataireRole}
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                            d.statut === 'ACTIF' 
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' 
                              : 'bg-red-100 text-red-900 border border-red-300'
                          }`}>
                            {d.statut}
                          </span>
                        </div>
                        <div className="text-slate-600 font-medium">
                          Pouvoir : <strong>{d.typePouvoir}</strong> · Périmètre : <strong>{d.perimetre}</strong>
                        </div>
                        <div className="text-[11px] text-slate-500 italic">
                          Motif : {d.motif}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Mandat {d.id} · Valide jusqu'au {new Date(d.dateFin).toLocaleDateString('fr-FR')} · WORM SHA-256 certifié
                        </div>
                      </div>

                      {d.statut === 'ACTIF' && (
                        <button
                          type="button"
                          onClick={() => handleRevoke(d.id)}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-300 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                          title="Révoquer immédiatement cette délégation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Révoquer</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. MANDATS REÇUS */}
          {activeTab === 'RECUES' && (
            <div className="space-y-3">
              <span className="text-slate-600 block">
                Autorisations formelles qui vous ont été déléguées par des supérieurs ou collègues créateurs :
              </span>

              {recues.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-500">
                  <ShieldCheck className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="font-bold">Aucun mandat de délégation actif reçu actuellement.</p>
                  <p className="text-[11px] mt-1">Vous intervenez exclusivement au titre de vos prérogatives statutaires directes.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recues.map(d => (
                    <div 
                      key={d.id}
                      className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 shadow-2xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">Mandant : {d.createurNom}</span>
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                            {d.createurRole}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-800 font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">
                          {d.id}
                        </span>
                      </div>

                      <div className="text-slate-700">
                        Vous êtes habilité à agir au nom de <strong>{d.createurNom}</strong> pour : <strong>{d.typePouvoir}</strong> sur le périmètre <strong>{d.perimetre}</strong>.
                      </div>
                      <div className="text-[11px] text-slate-600 italic">
                        « {d.motif} »
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Validité : {new Date(d.dateDebut).toLocaleDateString('fr-FR')} au {new Date(d.dateFin).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. NOUVELLE DÉLÉGATION FORMULAIRE */}
          {activeTab === 'NOUVELLE' && (
            <form onSubmit={handleCreateDelegation} className="space-y-4">
              <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-900">
                Vous vous apprêtez à octroyer un mandat officiel permettant à un membre de votre équipe de modifier ou valider des données créées sous votre responsabilité.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Bénéficiaire du Mandat (Membre d'Équipe) :
                  </label>
                  <select
                    value={selectedDelegataireId}
                    onChange={(e) => setSelectedDelegataireId(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 font-medium bg-white"
                  >
                    {teamEligibleUsers.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.prenom} {u.nom} — {u.roleLibelle} ({u.structureNom})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Nature du Pouvoir Délégué :
                  </label>
                  <select
                    value={typePouvoir}
                    onChange={(e) => setTypePouvoir(e.target.value as TypePouvoirDelegue)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 font-bold bg-white"
                  >
                    <option value="MODIFICATION">MODIFICATION UNIQUEMENT (Saisie et mise à jour)</option>
                    <option value="VALIDATION">VALIDATION UNIQUEMENT (Approbation et visa)</option>
                    <option value="COMPLETE">POUVOIR COMPLET (Modification et Validation)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Périmètre Fonctionnel de la Délégation :
                  </label>
                  <select
                    value={perimetre}
                    onChange={(e) => setPerimetre(e.target.value as PerimetreDelegation)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 font-medium bg-white"
                  >
                    <option value="TOUT">TOUT LE PÉRIMÈTRE DE MA CHARGE</option>
                    <option value="SCOLARITE">SCOLARITÉ (Élèves, Présences, Inscriptions)</option>
                    <option value="ETABLISSEMENTS">ÉTABLISSEMENTS & CARTE SCOLAIRE</option>
                    <option value="RH">RESSOURCES HUMAINES & AFFECTATIONS ENSEIGNANTS</option>
                    <option value="INSPECTIONS">INSPECTIONS PÉDAGOGIQUES & CONTRÔLE</option>
                    <option value="WORKFLOWS">WORKFLOWS & CIRCUITS DE DÉCISION</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Date d'Échéance du Mandat :
                  </label>
                  <input
                    type="date"
                    value={dateFin}
                    onChange={(e) => setDateFin(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 font-medium bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Motif Administratif & Justification Opposable :
                </label>
                <textarea
                  rows={2}
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 font-medium bg-white"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('ACCORDEES')}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
                >
                  <Key className="w-4 h-4" />
                  <span>Valider et Sceller le Mandat WORM</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="font-mono">SIGEA-DELEGATION-ENGINE V5.0</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-semibold cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
