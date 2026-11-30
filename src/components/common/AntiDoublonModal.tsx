/**
 * SIGEA-MEN Niger - Modal d'Interdiction de Doublon & Arbitrage MDM
 * Applique la Règle Républicaine Fondamentale : « Il n'y a pas de doublons. »
 */

import React from 'react';
import { 
  AlertOctagon, 
  ShieldAlert, 
  ArrowRight, 
  CheckCircle2, 
  X, 
  FileSearch,
  ExternalLink,
  RotateCcw,
  Scale
} from 'lucide-react';
import { ConflitDoublon } from '../../services/deduplicationEngine';

interface AntiDoublonModalProps {
  isOpen: boolean;
  onClose: () => void;
  conflit: ConflitDoublon | null;
  donneesSaisies: Record<string, any>;
  onCorrigerSaisie: () => void;
  onConsulterExistant?: (idExistant: string) => void;
}

export const AntiDoublonModal: React.FC<AntiDoublonModalProps> = ({
  isOpen,
  onClose,
  conflit,
  donneesSaisies,
  onCorrigerSaisie,
  onConsulterExistant
}) => {
  if (!isOpen || !conflit) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-2xl w-full border-2 border-rose-300 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Ruban Républicain avec mise en garde */}
        <div className="flex h-1.5 w-full">
          <div className="bg-rose-600 flex-1" />
          <div className="bg-amber-500 flex-1" />
          <div className="bg-rose-600 flex-1" />
        </div>

        {/* En-tête de Blocage Strict */}
        <div className="bg-rose-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-800 rounded-xl text-white shadow-xs">
              <AlertOctagon className="w-6 h-6 text-rose-200" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-rose-300 font-bold uppercase tracking-wider">
                Règle Fondamentale 1.6 & Titre IX CCT V5.0
              </div>
              <h3 className="text-base font-black">
                {conflit.niveauGravite === 'BLOQUANT_STRICT' 
                  ? 'Conflit d\'Unicité Bloquant · Doublon Détecté' 
                  : 'Alerte d\'Homonymie · Arbitrage MDM Requis'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-rose-200 hover:text-white p-1 rounded-lg hover:bg-rose-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bannière de gravité et score de similarité */}
        <div className="p-4 bg-rose-50 border-b border-rose-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0" />
            <div className="text-xs text-rose-900 leading-snug">
              <span className="font-bold">Interdiction d'enregistrement : </span>
              {conflit.motifRefus}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] font-bold uppercase text-rose-700">Similarité</div>
            <div className="text-xl font-black text-rose-800 tabular-nums">
              {conflit.tauxSimilarite}%
            </div>
          </div>
        </div>

        {/* Comparatif Visuel Côte à Côte */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Comparaison entre votre saisie et l'enregistrement existant dans le Registre National :
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Colonne 1 : Données en cours de saisie */}
            <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-amber-900 uppercase bg-amber-200/70 px-2 py-0.5 rounded">
                  Votre Saisie Actuelle
                </span>
                <span className="text-[10px] text-amber-800 font-bold">Tentative</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-800">
                <div>
                  <span className="text-slate-500 text-[11px] block">Identité :</span>
                  <span className="font-bold text-slate-900">
                    {donneesSaisies.prenom} {donneesSaisies.nom}
                  </span>
                </div>

                {(donneesSaisies.idEleveNational || donneesSaisies.matricule || donneesSaisies.codeStructure) && (
                  <div>
                    <span className="text-slate-500 text-[11px] block">Identifiant / Matricule :</span>
                    <span className="font-mono font-bold text-rose-700 bg-white px-1.5 py-0.5 rounded border border-rose-200 inline-block">
                      {donneesSaisies.idEleveNational || donneesSaisies.matricule || donneesSaisies.codeStructure}
                    </span>
                  </div>
                )}

                {donneesSaisies.dateNaissance && (
                  <div>
                    <span className="text-slate-500 text-[11px] block">Date de Naissance :</span>
                    <span className="font-medium text-slate-800">{donneesSaisies.dateNaissance}</span>
                  </div>
                )}

                {donneesSaisies.lieuNaissance && (
                  <div>
                    <span className="text-slate-500 text-[11px] block">Lieu :</span>
                    <span className="font-medium text-slate-800">{donneesSaisies.lieuNaissance}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Colonne 2 : Donnée existante verrouillée */}
            <div className="p-4 rounded-xl border-2 border-rose-300 bg-rose-50/70 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-rose-900 uppercase bg-rose-200 px-2 py-0.5 rounded">
                  Fiche Déjà Existante (MDM)
                </span>
                <span className="text-[10px] text-rose-800 font-bold">Collision {conflit.tauxSimilarite}%</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-800">
                <div>
                  <span className="text-slate-500 text-[11px] block">Nom officiel :</span>
                  <span className="font-bold text-rose-950">
                    {conflit.nomComplet}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 text-[11px] block">Identifiant officiel :</span>
                  <span className="font-mono font-bold text-rose-900 bg-white px-1.5 py-0.5 rounded border border-rose-300 inline-block">
                    {conflit.identifiantPrincipal}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 text-[11px] block">Détails d'enregistrement :</span>
                  <span className="text-slate-700 text-[11px] block">{conflit.details}</span>
                  <span className="text-slate-600 text-[11px] font-medium block">{conflit.structureOuLieu}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Rappel Juridique & Statutaire */}
          <div className="p-3 bg-slate-100 rounded-xl text-slate-700 text-xs flex items-start gap-2.5">
            <Scale className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed text-[11px]">
              <strong>Principe d'intégrité de l'État :</strong> Le SIGEA-MEN garantit l'unicité biométrique et administrative de chaque élève, enseignant et école. Pour éviter toute altération des statistiques nationales, les doublons sont rejetés à la source.
            </p>
          </div>
        </div>

        {/* Boutons d'Action */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Annuler la saisie
          </button>

          <button
            type="button"
            onClick={() => {
              onCorrigerSaisie();
              onClose();
            }}
            className="w-full sm:w-auto px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Corriger les informations
          </button>

          {onConsulterExistant && (
            <button
              type="button"
              onClick={() => {
                onConsulterExistant(conflit.idExistant);
                onClose();
              }}
              className="w-full sm:w-auto px-4 py-2 bg-[#0F6CBD] hover:bg-[#115EA3] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <FileSearch className="w-3.5 h-3.5" />
              Consulter la fiche existante
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
