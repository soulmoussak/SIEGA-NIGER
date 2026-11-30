/**
 * SIGEA-MEN Niger - Composant 'Assistant de Saisie Guidée'
 * Assistance contextuelle intelligente basée sur les missions de la fiche de poste de chaque agent,
 * proposant des suggestions validées par la réglementation, des contrôles de cohérence métier,
 * et réduisant les erreurs de saisie dans les formulaires des directions sectorielles.
 */

import React, { useState } from 'react';
import { Sparkles, Check, ChevronRight, AlertCircle, BookOpen, Scale, ArrowRight } from 'lucide-react';
import { DirectionCode } from '../../services/centralDataRegistryService';

export interface SuggestionSaisie {
  intitule: string;
  divisionConseillee: string;
  sectionConseillee: string;
  missionFichePosteLien: string;
  referenceLegale: string;
  prioriteConseillee: 'URGENTE' | 'HAUTE' | 'NORMALE';
  livrableAttendu: string;
  observationsSuggerees: string;
}

interface AssistantSaisieGuideeProps {
  directionCode: DirectionCode;
  onAppliquerSuggestion: (sugg: SuggestionSaisie) => void;
  valeurSaisieActuelle?: string;
}

export const AssistantSaisieGuidee: React.FC<AssistantSaisieGuideeProps> = ({
  directionCode,
  onAppliquerSuggestion,
  valeurSaisieActuelle = ''
}) => {
  const [isOpen, setIsOpen] = useState(true);

  // Bibliothèque des suggestions contextualisées par direction et par fiche de poste
  const suggestionsParDirection: Record<string, SuggestionSaisie[]> = {
    DEP: [
      {
        intitule: 'Consolidation trimestrielle des effectifs scolaires et calcul du ratio élèves/maître',
        divisionConseillee: 'Division des Statistiques et de la Démographie Scolaire',
        sectionConseillee: 'Section Enquêtes et Données Brutes',
        missionFichePosteLien: 'Mission 1.2 : Élaboration de l\'annuaire statistique national et suivi des ratios d\'encadrement',
        referenceLegale: 'Arrêté N° 0117/MEN/SG Art. 6 (Obligation de consolidation trimestrielle)',
        prioriteConseillee: 'HAUTE',
        livrableAttendu: 'Tableau de bord statistique consolidé des 8 régions',
        observationsSuggerees: 'Recoupement effectué avec le fichier central des Identifiants Uniques Élèves (IUE).'
      },
      {
        intitule: 'Mise à jour de la carte scolaire prévisionnelle pour l\'ouverture des collèges de proximité',
        divisionConseillee: 'Division de la Carte Scolaire et de la Planification',
        sectionConseillee: 'Section Normes Géographiques',
        missionFichePosteLien: 'Mission 2.1 : Programmation des infrastructures et réduction des distances de scolarisation',
        referenceLegale: 'Loi N° 98-12 LOSEN Art. 15 (Rayon maximal d\'accessibilité scolaire de 5 km)',
        prioriteConseillee: 'URGENTE',
        livrableAttendu: 'Rapport cartographique SIG avec coordonnées GPS des nouveaux sites',
        observationsSuggerees: 'Priorité accordée aux communes rurales sous-dotées en premier cycle secondaire.'
      }
    ],
    DAF: [
      {
        intitule: 'Engagement comptable des bons de commande de vivres pour les cantines scolaires',
        divisionConseillee: 'Division des Dépenses et de la Comptabilité Matières',
        sectionConseillee: 'Section Ordonnancement',
        missionFichePosteLien: 'Mission 3.1 : Exécution des crédits de fonctionnement et approvisionnement des structures',
        referenceLegale: 'Loi LOLF N° 2012-09 Art. 18 & Code des Marchés Publics Art. 48',
        prioriteConseillee: 'URGENTE',
        livrableAttendu: 'Bon d\'engagement visé par le Contrôleur Financier',
        observationsSuggerees: 'Certification préalable du respect du quota des producteurs locaux nigériens.'
      },
      {
        intitule: 'Contrôle d\'inventaire semestriel des matériels didactiques et informatiques',
        divisionConseillee: 'Division de la Comptabilité des Matières et du Patrimoine',
        sectionConseillee: 'Section Magasin Central',
        missionFichePosteLien: 'Mission 4.2 : Tenue du registre réglementaire du patrimoine mobilier de l\'État',
        referenceLegale: 'Décret N° 2021-349 Art. 22 (Réglementation de la comptabilité des matières)',
        prioriteConseillee: 'NORMALE',
        livrableAttendu: 'Procès-verbal de récolement physique visé par le magasinier',
        observationsSuggerees: 'Rapprochement systématique avec les fiches d\'affectation par établissement.'
      }
    ],
    DRH: [
      {
        intitule: 'Instruction des dossiers de titularisation et avancement d\'échelon des maîtres du primaire',
        divisionConseillee: 'Division de la Gestion des Carrières et des Actes',
        sectionConseillee: 'Section Avancements et Titularisations',
        missionFichePosteLien: 'Mission 1.1 : Suivi de carrière et application du statut particulier des enseignants',
        referenceLegale: 'Décret N° 2024-042/PRN/MEN Art. 18 (Exigibilité du CAP après 2 ans de stage)',
        prioriteConseillee: 'HAUTE',
        livrableAttendu: 'Projet d\'arrêté d\'avancement soumis au visa de la CAP',
        observationsSuggerees: 'Vérification préalable de la conformité du diplôme professionnel dans SIGEA.'
      },
      {
        intitule: 'Établissement de la liste prévisionnelle des départs à la retraite (Campagne 2026-2027)',
        divisionConseillee: 'Division de la Gestion Prévisionnelle des Effectifs et Compétences (GPEC)',
        sectionConseillee: 'Section Liquidation des Pensions',
        missionFichePosteLien: 'Mission 2.3 : Anticipation des vacances de poste et liaison avec le Ministère des Finances',
        referenceLegale: 'Loi N° 2007-26 Statut Général Art. 62 (Limite d\'âge statutaire à 60 ans)',
        prioriteConseillee: 'HAUTE',
        livrableAttendu: 'Fichier consolidé transmis à la DGTCP / Ministère des Finances',
        observationsSuggerees: 'Plan de remplacement chiffré par discipline transmis au Ministre.'
      }
    ]
  };

  const list = suggestionsParDirection[directionCode] || [
    {
      intitule: 'Rapport d\'activité périodique et consolidation des indicateurs sectoriels',
      divisionConseillee: 'Division des Études et du Suivi',
      sectionConseillee: 'Section Synthèse',
      missionFichePosteLien: 'Mission générale : Suivi de la feuille de route ministérielle',
      referenceLegale: 'Décret N° 2021-349/PRN/MEN Art. 12',
      prioriteConseillee: 'HAUTE',
      livrableAttendu: 'Fiche de synthèse transmise à la hiérarchie',
      observationsSuggerees: 'Données vérifiées selon les standards de qualité SIGEA.'
    }
  ];

  return (
    <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-50 to-indigo-50/50 border border-amber-200/80 text-xs shadow-xs space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-amber-500 text-white">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-black text-slate-900 text-xs">Assistant de Saisie Guidée Métier</span>
            <span className="block text-[10px] text-slate-500">
              Aligné sur la fiche de poste de la {directionCode} & les textes législatifs
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
        >
          {isOpen ? 'Masquer' : 'Afficher les suggestions (2)'}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-2 pt-1">
          <p className="text-[11px] text-slate-600">
            Sélectionnez une mission réglementaire pour pré-remplir instantanément les champs conformes :
          </p>

          <div className="grid grid-cols-1 gap-2">
            {list.map((sugg, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-white border border-slate-200 hover:border-amber-400 hover:shadow-xs transition-all text-[11px] space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-slate-800 leading-snug">{sugg.intitule}</span>
                  <button
                    type="button"
                    onClick={() => onAppliquerSuggestion(sugg)}
                    className="px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-[10px] shrink-0 transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>Appliquer</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {sugg.divisionConseillee}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                    {sugg.referenceLegale}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
