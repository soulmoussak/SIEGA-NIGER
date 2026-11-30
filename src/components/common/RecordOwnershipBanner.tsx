/**
 * SIGEA-MEN Niger - Bannière de Paternité Souveraine & Gouvernance d'Équipe
 * Règle 1 : « Une information ne peut être modifiée que par son créateur. »
 * Règle 2 : « Il peut déléguer l'autorisation de modification ou de validation à son équipe. »
 */

import React from 'react';
import { 
  Lock, 
  Unlock, 
  ShieldCheck, 
  Key, 
  Users, 
  UserCheck, 
  AlertCircle, 
  Calendar,
  Award,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { SIGEAUser, DataRecordOwnership, PerimetreDelegation } from '../../types/sigea';
import { DelegationEngine, VerificationDroitResult } from '../../services/delegationEngine';

interface RecordOwnershipBannerProps {
  ownership: DataRecordOwnership;
  currentUser: SIGEAUser;
  perimetre?: PerimetreDelegation;
  actionRequise?: 'MODIFICATION' | 'VALIDATION';
  onOpenDelegationModal?: () => void;
  compact?: boolean;
}

export const RecordOwnershipBanner: React.FC<RecordOwnershipBannerProps> = ({
  ownership,
  currentUser,
  perimetre = 'TOUT',
  actionRequise = 'MODIFICATION',
  onOpenDelegationModal,
  compact = false
}) => {
  const droit: VerificationDroitResult = DelegationEngine.verifierDroitModification(
    currentUser,
    ownership,
    perimetre,
    actionRequise
  );

  const isCreator = currentUser.id === ownership.createurId || currentUser.login === ownership.createurId;
  const isSuperviseur = currentUser.role === 'ROLE_MINISTRE' || currentUser.role === 'ROLE_SG';
  const isDelegataire = droit.typeDroit === 'DELEGATAIRE_HABILITE';

  if (compact) {
    return (
      <div className={`p-2 rounded-lg border text-xs flex items-center justify-between gap-2 ${
        droit.autorise 
          ? isCreator 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
            : 'bg-blue-50 border-blue-200 text-blue-900'
          : 'bg-slate-100 border-slate-300 text-slate-700'
      }`}>
        <div className="flex items-center gap-1.5 truncate">
          {droit.autorise ? (
            <Unlock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          )}
          <span className="truncate">
            {isCreator && 'Créé par vous (Paternité souveraine)'}
            {isDelegataire && `Modifiable par délégation de ${ownership.createurNom}`}
            {isSuperviseur && !isCreator && `Autorisé par tutelle suprême (${currentUser.roleLibelle})`}
            {!droit.autorise && `Créé par ${ownership.createurNom} (Lecture seule)`}
          </span>
        </div>

        {onOpenDelegationModal && (
          <button
            type="button"
            onClick={onOpenDelegationModal}
            className="text-[10px] font-bold underline shrink-0 cursor-pointer"
          >
            {isCreator ? 'Déléguer à l\'équipe' : 'Gouvernance'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`rounded-xl border p-4 shadow-2xs space-y-3 transition-colors ${
      droit.autorise 
        ? isCreator
          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
          : isDelegataire
            ? 'bg-blue-50/80 border-blue-200 text-blue-950'
            : 'bg-amber-50/70 border-amber-200 text-amber-950'
        : 'bg-slate-50 border-slate-300 text-slate-800'
    }`}>
      {/* Ligne 1 : Statut de gouvernance & Paternité */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-lg text-white shadow-2xs ${
            droit.autorise 
              ? isCreator ? 'bg-emerald-600' : isDelegataire ? 'bg-blue-600' : 'bg-amber-600'
              : 'bg-slate-500'
          }`}>
            {droit.autorise ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                Paternité Souveraine de la Donnée
              </span>
              <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
                droit.autorise
                  ? isCreator ? 'bg-emerald-200 text-emerald-900' : 'bg-blue-200 text-blue-900'
                  : 'bg-slate-200 text-slate-700'
              }`}>
                {isCreator && '✓ Vous êtes le Créateur'}
                {isDelegataire && '★ Délégation Active'}
                {isSuperviseur && !isCreator && '⚖ Tutelle Hiérarchique'}
                {!droit.autorise && '🔒 Verrouillé'}
              </span>
            </div>
            <div className="text-xs font-bold mt-0.5">
              {droit.message}
            </div>
          </div>
        </div>

        {/* Action Délégation */}
        {onOpenDelegationModal && (
          <div className="flex items-center gap-2">
            {isCreator ? (
              <button
                type="button"
                onClick={onOpenDelegationModal}
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                Déléguer à mon équipe
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenDelegationModal}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Key className="w-3.5 h-3.5 text-amber-600" />
                Vérifier les délégations
              </button>
            )}
          </div>
        )}
      </div>

      {/* Ligne 2 : Détails d'audit & Mandat */}
      <div className="pt-2 border-t border-black/5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-600">
        <div>
          <span className="font-semibold block text-slate-500">Créateur originel :</span>
          <span className="font-medium text-slate-900">{ownership.createurNom} ({ownership.createurRole})</span>
        </div>

        <div>
          <span className="font-semibold block text-slate-500">Date de création :</span>
          <span className="font-medium text-slate-900">
            {new Date(ownership.dateCreation).toLocaleDateString('fr-FR', { 
              year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
            })}
          </span>
        </div>

        <div>
          <span className="font-semibold block text-slate-500">Règle CCT V5.0 :</span>
          <span className="font-medium text-slate-900">
            {droit.autorise ? 'Écriture / Modification permise' : 'Lecture seule stricte'}
          </span>
        </div>
      </div>

      {/* Si modification par délégation, mention du mandat */}
      {isDelegataire && droit.delegationActive && (
        <div className="p-2.5 rounded-lg bg-white/90 border border-blue-200 text-xs text-blue-900 space-y-1">
          <div className="flex items-center gap-2 font-bold text-[11px]">
            <Award className="w-3.5 h-3.5 text-blue-700" />
            Mandat de Délégation Réf : {droit.delegationActive.id}
          </div>
          <p className="text-[11px] text-blue-800 leading-snug">
            Motif : {droit.delegationActive.motif} — Base légale : {droit.delegationActive.baseLegale || 'Note de service'}
          </p>
        </div>
      )}
    </div>
  );
};
