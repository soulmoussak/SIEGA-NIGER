/**
 * SIGEA-MEN Niger - Cartographie des Liens Inter-Modules, Menus & Chaîne des Acteurs
 * Met en lumière la logique organisationnelle entre tous les échelons hiérarchiques du MEN Niger :
 * Du Ministre (Niveau 0) aux Directeurs d'école (Niveau 18) et Organes Communautaires (Niveau 20)
 */

import React, { useState } from 'react';
import { 
  Network, 
  ArrowRight, 
  ArrowDown, 
  ShieldCheck, 
  Users, 
  Layers, 
  CheckCircle2, 
  Lock, 
  Key, 
  Compass, 
  FileText, 
  Building2, 
  GraduationCap, 
  Briefcase,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { SIGEAUser, SIRole, HierarchyLevel } from '../../types/sigea';
import { PRESET_USERS } from '../../data/masterData';

interface ActorInterconnectionModalProps {
  currentUser: SIGEAUser;
  isOpen: boolean;
  onClose: () => void;
  onOpenDelegationModal?: () => void;
  onNavigateToModule?: (moduleId: any) => void;
}

interface ActorLinkDefinition {
  niveau: HierarchyLevel;
  role: SIRole;
  titre: string;
  structure: string;
  missionsPrincipales: string[];
  menusAttribues: { module: string; menus: string[]; prerogative: 'CREATION_SOUVERAINE' | 'VALIDATION' | 'CONSULTATION_SEULE' }[];
  fluxEntrants: string[];
  fluxSortants: string[];
  superieurImmediat: string;
  subordonnesDirects: string[];
}

export const ActorInterconnectionModal: React.FC<ActorInterconnectionModalProps> = ({
  currentUser,
  isOpen,
  onClose,
  onOpenDelegationModal,
  onNavigateToModule
}) => {
  const [selectedActorRole, setSelectedActorRole] = useState<SIRole>(currentUser.role);

  if (!isOpen) return null;

  // Référentiel des liens et interactions par grand profil d'acteur du MEN Niger
  const ACTORS_MAP: Record<string, ActorLinkDefinition> = {
    ROLE_MINISTRE: {
      niveau: 0,
      role: 'ROLE_MINISTRE',
      titre: 'Ministre de l\'Éducation Nationale',
      structure: 'Cabinet Ministériel (Niveau Central)',
      missionsPrincipales: [
        'Définit et impulse la politique éducative nationale de la République du Niger',
        'Signature souveraine des Actes Régaliens (Arrêtés, Décisions d\'ouverture, Agréments)',
        'Arbitrage stratégique des grands équilibres et des budgets du PSEF'
      ],
      menusAttribues: [
        { module: 'Actes Régaliens (Titre VIII)', menus: ['Signature Sécurisée WORM', 'Scellement Électronique PKI', 'Journal Officiel'], prerogative: 'CREATION_SOUVERAINE' },
        { module: 'Tableau de Bord National (Titre II)', menus: ['Vue Synthèse Républicaine', 'Carte de Présence Scolaire', 'Alertes Nationales'], prerogative: 'VALIDATION' },
        { module: 'Gouvernance & Audit (Titre IX)', menus: ['Pistes d\'Audit Inaltérables', 'Qualité MDM', 'Délégations'], prerogative: 'CREATION_SOUVERAINE' }
      ],
      fluxEntrants: [
        'Projets d\'arrêtés et d\'actes préparés par le Secrétaire Général',
        'Rapports d\'inspection générale des services (IGS) et alertes de crise',
        'Synthèse des statistiques nationales de la rentrée scolaire (DS/PI)'
      ],
      fluxSortants: [
        'Arrêtés ministériels signés et scellés opposables aux tiers',
        'Directives présidentielles et lettres de mission aux DREN',
        'Délégations formelles de signature et de modification au Secrétaire Général'
      ],
      superieurImmediat: 'Premier Ministre & Chef de l\'État',
      subordonnesDirects: ['Secrétaire Général (SG)', 'Directeur de Cabinet', 'Inspection Générale (IGS)']
    },
    ROLE_SG: {
      niveau: 2,
      role: 'ROLE_SG',
      titre: 'Secrétaire Général du Ministère',
      structure: 'Secrétariat Général (Administration Centrale)',
      missionsPrincipales: [
        'Coordination technique des 13 Directions Techniques et 8 Directions d\'Appui',
        'Instruction des dossiers administratifs et circuits de validation des workflows',
        'Délégataire souverain du Ministre pour les actes de gestion courante'
      ],
      menusAttribues: [
        { module: 'Workflows & Décisions (Titre VI)', menus: ['Circuit des 150+ Workflows', 'Bannette des Visas SG', 'Contrôle des Délais'], prerogative: 'VALIDATION' },
        { module: 'Ressources Humaines (Titre III)', menus: ['Mouvements Nationaux', 'Commissions d\'Affectation', 'Postes Vacants'], prerogative: 'CREATION_SOUVERAINE' },
        { module: 'Rapports & Statistiques (Titre X)', menus: ['Rapports Hebdomadaires', 'Pointages Consolidés'], prerogative: 'VALIDATION' }
      ],
      fluxEntrants: [
        'Dossiers de création d\'écoles transmis par les DREN',
        'Demandes de mutation d\'enseignants et états de présence mensuels',
        'Bordereaux de transmission des directions techniques'
      ],
      fluxSortants: [
        'Visas horodatés transmis au Ministre pour signature régalienne',
        'Ordres de service et instructions d\'exécution aux 8 DRENs',
        'Mandats de délégation accordés aux Directeurs Centraux'
      ],
      superieurImmediat: 'Ministre de l\'Éducation Nationale',
      subordonnesDirects: ['Directeurs Généraux (DGE, DGPQ)', 'Directeurs Techniques', 'Directeurs Régionaux (DREN)']
    },
    ROLE_DREN: {
      niveau: 9,
      role: 'ROLE_DREN',
      titre: 'Directeur Régional de l\'Éducation (DREN)',
      structure: 'Direction Régionale (Échelon Déconcentré Régional)',
      missionsPrincipales: [
        'Pilotage de la carte scolaire et des effectifs sur l\'ensemble de la région',
        'Coordination des Directions Départementales (DDEN) et Inspections (ICEP/IESG)',
        'Arbitrage des dotations de fournitures, cantines et gestion des crises locales'
      ],
      menusAttribues: [
        { module: 'Affectation & Élèves (Titre V)', menus: ['Ventilation Régionale', 'Passage en 6ème', 'Transferts Inter-Départements'], prerogative: 'CREATION_SOUVERAINE' },
        { module: 'Inspections & Pédagogie (Titre VII)', menus: ['Campagnes d\'Inspection', 'Visas ICEP', 'Plan d\'Amélioration'], prerogative: 'VALIDATION' },
        { module: 'Infrastructures & Urgences (Titre IV)', menus: ['Zéro Paillote Régional', 'Forages WASH', 'Abris EiE'], prerogative: 'CREATION_SOUVERAINE' }
      ],
      fluxEntrants: [
        'Rapports d\'inspection pédagogique des ICEP et IESG',
        'Pointages journaliers d\'élèves et d\'enseignants des écoles',
        'Alertes d\'inondations ou de fermetures temporaires d\'écoles'
      ],
      fluxSortants: [
        'Bordereaux mensuels consolidés transmis au SG et à la DS/PI',
        'Affectations départementales des enseignants transmises aux DDEN',
        'Délégations de signature accordées aux chefs de division DREN'
      ],
      superieurImmediat: 'Secrétaire Général du MEN & Gouverneur de Région',
      subordonnesDirects: ['Directeurs Départementaux (DDEN)', 'Inspecteurs Pédagogiques Régionaux (IPR)', 'Chefs de Division DREN']
    },
    ROLE_ICEP: {
      niveau: 13,
      role: 'ROLE_ICEP',
      titre: 'Inspecteur de l\'Enseignement Primaire (ICEP)',
      structure: 'Inspection de Circonscription (Échelon Pédagogique)',
      missionsPrincipales: [
        'Contrôle pédagogique, inspection inopinée et évaluation notée des enseignants',
        'Validation des progressions de cours et respect des programmes nationaux',
        'Formation continue de proximité et animation des secteurs pédagogiques (CAPED)'
      ],
      menusAttribues: [
        { module: 'Inspections Pédagogiques (Titre VII)', menus: ['Fiches d\'Évaluation /20', 'Rapports de Visite de Classe', 'Visas Didactiques'], prerogative: 'CREATION_SOUVERAINE' },
        { module: 'Personnel Enseignant (Titre III)', menus: ['Notation Pédagogique', 'Suivi des Titularisations', 'Remplacements'], prerogative: 'VALIDATION' },
        { module: 'Scolarité & Examens (Titre V)', menus: ['Centres d\'Examen CFEPD', 'Listes de Candidats'], prerogative: 'VALIDATION' }
      ],
      fluxEntrants: [
        'Cahiers de textes et fiches de préparation des enseignants',
        'Rapports de rentrée et déclarations d\'effectifs des directeurs d\'école',
        'Comptes-rendus des réunions de CAPED et bilans d\'étape'
      ],
      fluxSortants: [
        'Fiches de notation pédagogique chiffrées transmises à la DREN et DRH',
        'Recommandations didactiques obligatoires aux enseignants inspectés',
        'Attestations de conformité pédagogique'
      ],
      superieurImmediat: 'Directeur Régional (DREN) & Directeur Départemental (DDEN)',
      subordonnesDirects: ['Conseillers Pédagogiques', 'Directeurs d\'Écoles Primaires du Secteur', 'Enseignants']
    },
    ROLE_ETAB_DIR_PRIMAIRE: {
      niveau: 18,
      role: 'ROLE_ETAB_DIR_PRIMAIRE',
      titre: 'Directeur d\'École Primaire',
      structure: 'Unité Éducative d\'Immatriculation (Établissement)',
      missionsPrincipales: [
        'Saisie et mise à jour quotidienne du registre des élèves et des présences',
        'Encadrement de l\'équipe pédagogique de l\'école et déclaration staff (Art. 1.8)',
        'Gestion de la cantine scolaire, des fournitures et liaison avec le CGDES'
      ],
      menusAttribues: [
        { module: 'Scolarité Quotidienne (Titre V)', menus: ['Pointage Présence Journalier', 'Inscriptions au Registre', 'Radiation/Abandon'], prerogative: 'CREATION_SOUVERAINE' },
        { module: 'Staff Établissement (Art. 1.8)', menus: ['Déclaration Exhaustive Personnel', 'Besoins en Postes'], prerogative: 'CREATION_SOUVERAINE' },
        { module: 'Cantine & Logistique (Titre IV)', menus: ['Rations Journalières', 'Livraison de Vivres'], prerogative: 'VALIDATION' }
      ],
      fluxEntrants: [
        'Feuilles de pointage transmises par chaque maître de classe',
        'Fournitures scolaires et manuels livrés par la DDEN',
        'Directives de l\'inspection ICEP'
      ],
      fluxSortants: [
        'Téléversement journalier des présences dans le SIGEA central',
        'Signalements d\'absentéisme prolongé et alertes décrochage',
        'Délégation de saisie accordée au maître adjoint ou directeur adjoint'
      ],
      superieurImmediat: 'Inspecteur ICEP de la Circonscription',
      subordonnesDirects: ['Enseignants Maîtres de Classe', 'Adjoint d\'École', 'Comité de Gestion (CGDES)']
    }
  };

  const activeActorData = ACTORS_MAP[selectedActorRole] || ACTORS_MAP.ROLE_MINISTRE;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Ruban officiel tricolore */}
        <div className="flex h-1.5 w-full">
          <div className="bg-amber-600 flex-1" />
          <div className="bg-white flex-1" />
          <div className="bg-emerald-600 flex-1" />
        </div>

        {/* Header Modal */}
        <div className="bg-emerald-800 dark:bg-slate-800 text-white p-5 flex items-center justify-between border-b border-emerald-900 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-600 rounded-xl text-white">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-emerald-200 font-bold uppercase tracking-wider">
                Architecture d'Interconnexion · Titre II & V CCT V5.0
              </div>
              <h3 className="text-base font-black text-white">
                Logique des Liens entre Modules, Menus & Acteurs du MEN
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

        {/* Sélecteur d'Acteur pour la Cartographie */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">Sélectionner un Échelon Hiérarchique à explorer :</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.keys(ACTORS_MAP).map((roleKey) => {
              const act = ACTORS_MAP[roleKey];
              const isSelected = selectedActorRole === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => setSelectedActorRole(roleKey as SIRole)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer text-xs ${
                    isSelected
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {act.titre.split(' ')[0]} ({act.role.replace('ROLE_', '')})
                </button>
              );
            })}
          </div>
        </div>

        {/* Corps principal */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* Fiche Profil Acteur & Niveau Hiérarchique */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50/60 via-white to-amber-50/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-800 text-white">
                  NIVEAU {activeActorData.niveau} CCT
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-bold">
                  {activeActorData.role}
                </span>
                {currentUser.role === activeActorData.role && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                    VOTRE PROFIL ACTUEL
                  </span>
                )}
              </div>
              <h4 className="text-base font-black text-slate-900">
                {activeActorData.titre}
              </h4>
              <p className="text-xs text-slate-600 font-medium">
                Structure de rattachement : <strong>{activeActorData.structure}</strong>
              </p>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDelegationModal?.();
                }}
                className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Gérer les Délégations d'Équipe</span>
              </button>
            </div>
          </div>

          {/* 1. Chaîne Hiérarchique Directe (Supérieurs et Subordonnés) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-xs">
                <ArrowRight className="w-4 h-4 text-emerald-700 rotate-[-90deg]" />
                <span>Autorité Hiérarchique Supérieure (Visas & Arbitrages) :</span>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200 font-bold text-slate-900">
                {activeActorData.superieurImmediat}
              </div>
              <span className="text-[10px] text-slate-500 block leading-tight">
                Reçoit les synthèses consolidées, les demandes d'arbitrage et les recours légaux.
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-xs">
                <ArrowDown className="w-4 h-4 text-amber-700" />
                <span>Équipe Subordonnée & Bénéficiaires de Délégation :</span>
              </div>
              <div className="space-y-1">
                {activeActorData.subordonnesDirects.map((sub, idx) => (
                  <div key={idx} className="p-2 bg-white rounded-lg border border-slate-200 font-semibold text-slate-800 text-[11px]">
                    • {sub}
                  </div>
                ))}
              </div>
              <span className="text-[10px] text-slate-500 block leading-tight">
                Ces collaborateurs peuvent recevoir un mandat formel de modification ou validation par délégation.
              </span>
            </div>
          </div>

          {/* 2. Menus & Sous-menus attribués à cet acteur avec prérogatives */}
          <div className="space-y-2.5">
            <h5 className="font-black text-slate-900 uppercase tracking-wide text-[11px] flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-700" />
              <span>Attribution des Menus, Sous-menus et Prérogatives :</span>
            </h5>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeActorData.menusAttribues.map((m, idx) => (
                <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <span className="font-bold text-slate-900 text-xs">{m.module}</span>
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${
                      m.prerogative === 'CREATION_SOUVERAINE'
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : m.prerogative === 'VALIDATION'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      {m.prerogative === 'CREATION_SOUVERAINE' ? 'CRÉATION' : m.prerogative}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {m.menus.map((sMenu, sIdx) => (
                      <div key={sIdx} className="text-[11px] text-slate-600 flex items-center gap-1.5">
                        <ChevronRight className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>{sMenu}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Flux d'Informations Entrants et Sortants */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200 space-y-2">
              <div className="font-bold text-blue-950 text-xs flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-700" />
                <span>Flux d'Informations Entrants (Données Collectées) :</span>
              </div>
              <ul className="space-y-1 text-slate-700 text-[11px]">
                {activeActorData.fluxEntrants.map((fe, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>{fe}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-2">
              <div className="font-bold text-emerald-950 text-xs flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Flux d'Informations Sortants (Décisions & Rapports) :</span>
              </div>
              <ul className="space-y-1 text-slate-700 text-[11px]">
                {activeActorData.fluxSortants.map((fs, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{fs}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4. Règle Qualité et Non-Duplication */}
          <div className="p-3.5 bg-slate-100 rounded-xl border border-slate-300 text-slate-700 text-xs space-y-1">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Règle d'Intégrité & Qualité de la Donnée Produite :</span>
            </div>
            <p>
              Toute donnée saisie par cet acteur fait l'objet d'un contrôle de collision instantané dans le Master Data Management (MDM). 
              Le principe d'immuabilité garantit que l'enregistrement initial porte la signature de {activeActorData.titre}, et ne peut être altéré que par lui-même ou son mandataire délégué.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="font-mono">SIGEA INTEROPERABILITÉ METIER V5.0</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-semibold cursor-pointer"
          >
            Fermer la Cartographie
          </button>
        </div>
      </div>
    </div>
  );
};
