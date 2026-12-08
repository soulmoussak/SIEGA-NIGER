import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  Mail,
  FileText,
  Users,
  ShieldCheck,
  Scale,
  Sparkles,
  Database,
  GraduationCap,
  Award,
  BookOpen,
  Building2,
  Calendar,
  Lock,
  Layers,
  ArrowRight,
  X,
  Command,
  Sliders,
  FileSpreadsheet,
  Activity,
  HardDrive
} from 'lucide-react';
import { ActiveModuleId } from './Sidebar';

interface GlobalCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

interface CommandItem {
  id: string;
  moduleId: ActiveModuleId;
  subModuleId?: string;
  title: string;
  category: 'PILOTAGE' | 'RH' | 'PEDAGOGIE' | 'AUDIT_CONFORMITE' | 'COLLABORATION';
  description: string;
  keywords: string[];
  shortcut?: string;
}

const COMMAND_LIST: CommandItem[] = [
  {
    id: 'cmd-dashboard',
    moduleId: 'DASHBOARD',
    subModuleId: 'dash_kpi',
    title: 'Tableau de Bord Exécutif',
    category: 'PILOTAGE',
    description: 'KPIs nationaux, cartes d\'écoles, parité et inspection',
    keywords: ['dashboard', 'kpi', 'accueil', 'statistiques', 'direction', 'vue'],
    shortcut: 'Ctrl+B'
  },
  {
    id: 'cmd-tdb-national',
    moduleId: 'TABLEAU_DE_BORD_NATIONAL',
    subModuleId: 'tdb_national',
    title: 'Tableau de Bord National (DEP / Décisionnel)',
    category: 'PILOTAGE',
    description: 'Synthèse macro-éducative des 8 régions et projections démographiques',
    keywords: ['national', 'ministre', 'dep', 'macro', 'carte', 'démographie', '5 ans']
  },
  {
    id: 'cmd-operations-anticipation',
    moduleId: 'TOOLBOX',
    subModuleId: 'tool_anticipation',
    title: 'Console Anticipation, Inter-Directions, Interministériel & S&E',
    category: 'PILOTAGE',
    description: 'Anticiper les tâches suivantes, instruire les demandes inter-directions et suivre les opérations',
    keywords: ['anticipation', 'tâches', 'inter-directions', 'interministériel', 'suivi', 'évaluation', 'toolbox']
  },
  {
    id: 'cmd-indicateurs-multiniveaux',
    moduleId: 'TABLEAU_DE_BORD_NATIONAL',
    subModuleId: 'tdb_suivi_indicateurs',
    title: 'Indicateurs Statistiques Étendus (5 Niveaux) & Suivi-Évaluation',
    category: 'PILOTAGE',
    description: 'Du Cabinet aux Écoles de Villages : indicateurs avancés et anticipation des besoins statistiques',
    keywords: ['indicateurs', 'statistiques', 'suivi', 'évaluation', 'niveaux', 'villages', 'dren', 'dep']
  },
  {
    id: 'cmd-strategic-decision',
    moduleId: 'STRATEGIC_DECISION_SUPPORT',
    subModuleId: 'strat_scorecard',
    title: 'Support à la Décision Stratégique (Présidence & Cabinet)',
    category: 'PILOTAGE',
    description: 'Agrégation macro des KPIs : Accès, Zéro Paillote, Exécution Budgétaire & Arbitrages',
    keywords: ['stratégie', 'présidence', 'ministre', 'cabinet', 'arbitrage', 'décision', 'paillote', 'budget']
  },
  {
    id: 'cmd-financial-transparency',
    moduleId: 'FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT',
    subModuleId: 'transp_overview',
    title: 'Transparence Financière & Suivi Partenaires (PTF, ONGN, ONGI)',
    category: 'PILOTAGE',
    description: 'Suivi en temps réel des décaissements et indicateurs d\'impact des bailleurs et ONG',
    keywords: ['finance', 'transparence', 'bailleurs', 'ptf', 'décaissement', 'unicef', 'banque mondiale', 'ong', 'ongi', 'ongn']
  },
  {
    id: 'cmd-staff',
    moduleId: 'STAFF_ETABLISSEMENT',
    subModuleId: 'stf_declaration',
    title: 'Personnel & RH Établissement',
    category: 'RH',
    description: 'Registre des agents, affectations, simulation solde et export CSV paie',
    keywords: ['personnel', 'rh', 'enseignant', 'matricule', 'paie', 'contractuel', 'professeur']
  },
  {
    id: 'cmd-rh-solde',
    moduleId: 'STAFF_ETABLISSEMENT',
    subModuleId: 'stf_simulation_solde',
    title: 'Simulation de Solde & Indemnités',
    category: 'RH',
    description: 'Calcul des indemnités sahariennes, craie et avancements',
    keywords: ['solde', 'salaire', 'indemnité', 'simulation', 'daf', 'bulletin']
  },
  {
    id: 'cmd-messagerie',
    moduleId: 'MESSAGERIE',
    title: 'Messagerie Officielle & Télégrammes',
    category: 'COLLABORATION',
    description: 'Communications sécurisées inter-directions, notes de service et télégrammes d\'urgence',
    keywords: ['message', 'mail', 'télégramme', 'contact', 'communication'],
    shortcut: 'Ctrl+M'
  },
  {
    id: 'cmd-audit',
    moduleId: 'AUDIT',
    subModuleId: 'aud_matrice_risques',
    title: 'Audit, Matrice des Risques & Registre WORM',
    category: 'AUDIT_CONFORMITE',
    description: 'Heatmap des risques par région, analyse de conformité et journal des actions critiques',
    keywords: ['audit', 'risque', 'heatmap', 'd3', 'décision', 'contrôle', 'registre', 'worm']
  },
  {
    id: 'cmd-conformite',
    moduleId: 'CONTROLE_CONFORMITE',
    title: 'Contrôle & Conformité des Données',
    category: 'AUDIT_CONFORMITE',
    description: 'Baromètre d\'intégrité, anomalies critiques et alertes automatiques',
    keywords: ['conformité', 'anomalie', 'toast', 'intégrité', 'qualité']
  },
  {
    id: 'cmd-archives',
    moduleId: 'GESTION_ARCHIVES',
    subModuleId: 'arch_recherche',
    title: 'Gestion des Archives & Synthèse Hebdomadaire',
    category: 'AUDIT_CONFORMITE',
    description: 'Archives historiques, arrêtés fondateurs et génération auto du vendredi 17h',
    keywords: ['archives', 'historique', 'synthèse', 'hebdomadaire', 'vendredi', 'décret', 'ocr']
  },
  {
    id: 'cmd-docs',
    moduleId: 'DOCUMENTS_CATALOGUE',
    subModuleId: 'doc_catalogue',
    title: 'Catalogue des 400 Modèles & Directives',
    category: 'COLLABORATION',
    description: 'Directives officielles, recherche sémantique IA et lecture vocale Text-to-Speech',
    keywords: ['documents', 'catalogue', 'modèles', 'word', 'audio', 'tts', 'voix', 'sémantique']
  },
  {
    id: 'cmd-rapports',
    moduleId: 'RAPPORTS',
    subModuleId: 'rap_annuel',
    title: 'Centre de Reporting & Exportations Multi-Formats',
    category: 'PILOTAGE',
    description: 'Modèles officiels républicains avec en-têtes et sceaux ministériels',
    keywords: ['rapport', 'pdf', 'export', 'officiel', 'sceau', 'ministère', 'word']
  },
  {
    id: 'cmd-notation',
    moduleId: 'NOTATION_SUIVI_SCOLAIRE',
    title: 'Notation & Suivi Scolaire des Élèves',
    category: 'PEDAGOGIE',
    description: 'Bulletins trimestriels, progression des moyennes et comparateur de classes',
    keywords: ['note', 'bulletin', 'trimestre', 'résultat', 'classe', 'évaluation']
  },
  {
    id: 'cmd-workflows',
    moduleId: 'WORKFLOWS',
    title: 'Circuits de Validation & Visas Hiérarchiques',
    category: 'COLLABORATION',
    description: 'Demandes en attente, visas et paraphes ministériels',
    keywords: ['workflow', 'visa', 'validation', 'circuit', 'signature', 'hiérarchie']
  },
  {
    id: 'cmd-transparence-diaspora',
    moduleId: 'TRANSPARENCE_PUBLIQUE',
    title: 'Transparence Budgétaire & Guichet Diaspora',
    category: 'PILOTAGE',
    description: 'Dotations scolaires régionales, co-financement diaspora et reçus fiscaux certifiés WORM',
    keywords: ['transparence', 'diaspora', 'don', 'parrainage', 'budget', 'lolf', 'open data', 'mécénat']
  },
  {
    id: 'cmd-interoperabilite-etat',
    moduleId: 'INTEROPERABILITE_ETAT',
    title: 'Passerelles d\'État & Interopérabilité mTLS',
    category: 'AUDIT_CONFORMITE',
    description: 'Hub souverain : RNEC/NINA, DGTCP Trésor, Douanes, Santé et CAMES/UEMOA',
    keywords: ['interopérabilité', 'api', 'état', 'rnec', 'nina', 'trésor', 'sigfip', 'douanes', 'cames']
  },
  {
    id: 'cmd-geoveille-urgences',
    moduleId: 'URGENCES_HYDRO_CLIMAT',
    title: 'Géo-Veille Inondation & Crues Sahéliennes',
    category: 'PILOTAGE',
    description: 'Surveillance Fleuve Niger, koris, alertes pluviométriques et repli Espaces Temporaires (ETA)',
    keywords: ['inondation', 'crue', 'fleuve', 'vigilance', 'météo', 'urgence', 'eta', 'évacuation']
  },
  {
    id: 'cmd-gouvernance-villages',
    moduleId: 'GOUVERNANCE_TERRITORIALE_VILLAGES',
    subModuleId: 'terr_chaine',
    title: 'Organes MEN, 256+ Communes & Écoles de Villages',
    category: 'PILOTAGE',
    description: 'Chaîne territoriale complète du Cabinet aux 8 DREN, 67 DDEP, ICEP, Communes, Secteurs et Villages/Campements',
    keywords: ['village', 'commune', 'dren', 'ddep', 'icep', 'secteur', 'hameau', 'campement', 'organe']
  },
  {
    id: 'cmd-crises-multi-aleas',
    moduleId: 'CRISES_URGENCE',
    subModuleId: 'cri_veille',
    title: 'Crises Multi-Aléas (Conflits, Terrorisme & Catastrophes)',
    category: 'PILOTAGE',
    description: 'Gestion ESU des conflits armés, terrorisme, inondations, sécheresses, incendies paillotes et épidémies',
    keywords: ['crise', 'esu', 'conflit', 'terrorisme', 'inondation', 'incendie', 'sécheresse', 'épidémie']
  },
  {
    id: 'cmd-refugies-pdi',
    moduleId: 'SCOLARISATION_REFUGIES_PDI',
    subModuleId: 'pdi_registre',
    title: 'Scolarisation Réfugiés & Déplacés Internes (PDI)',
    category: 'PEDAGOGIE',
    description: 'Continuité éducative du Préscolaire à la Terminale & AENF, NIM provisoire et dérogations CFEPD/BEPC/BAC',
    keywords: ['réfugié', 'pdi', 'déplacé', 'etape', 'passerelle', 'aenf', 'nim', 'dérogation', 'équivalence']
  },
  {
    id: 'cmd-referencement-interministeriel',
    moduleId: 'REFERENCEMENT_INTERMINISTERIEL',
    subModuleId: 'ref_transfert_social_sante',
    title: 'Référencement Interministériel & Transfert Action Sociale / Santé',
    category: 'COLLABORATION',
    description: 'Passerelles officielles vers Action Sociale (MASPFPE), Santé Publique (MSP), MESRIT, MEFTP et Intérieur',
    keywords: ['référencement', 'ministère', 'mesrit', 'meftp', 'intérieur', 'action sociale', 'santé', 'transfert', 'prérogative']
  },
  {
    id: 'cmd-urgences-humanitaires',
    moduleId: 'URGENCES_HUMANITAIRES',
    subModuleId: 'hum_temps_reel',
    title: 'Gestion des Urgences Humanitaires (Temps Réel, Infra, Profs, Kits)',
    category: 'PILOTAGE',
    description: 'Suivi temps réel des écoles en zone de conflit/sinistrées, fiches infrastructures, enseignants déplacés et kits d\'urgence',
    keywords: ['humanitaire', 'conflit', 'sinistre', 'infrastructure', 'enseignant déplacé', 'kit urgence', 'temps réel']
  },
  {
    id: 'cmd-veille-intelligence-scolaire',
    moduleId: 'VEILLE_INTELLIGENCE_SCOLAIRE',
    subModuleId: 'veille_carte',
    title: 'Veille & Intelligence Scolaire (Conflits, PDI, Incidents & Carte)',
    category: 'PILOTAGE',
    description: 'Alertes zones de conflits, données déplacés internes (PDI), incidents sécuritaires et cartographie des établissements vulnérables',
    keywords: ['veille', 'intelligence', 'conflit', 'pdi', 'incident', 'sécurité', 'carte', 'vulnérable', 'dpps']
  },
  {
    id: 'cmd-gestion-resilience-scolaire',
    moduleId: 'GESTION_RESILIENCE_SCOLAIRE',
    subModuleId: 'res_suivi_pedago',
    title: 'Gestion de la Résilience Scolaire (PDI, Réfugiés, Workflow & Transferts)',
    category: 'PILOTAGE',
    description: 'Centralisation PDI/réfugiés, suivi pédagogique de crise, fiches transfert Action Sociale / Santé et continuité communale',
    keywords: ['résilience', 'pdi', 'réfugié', 'workflow', 'transfert', 'action sociale', 'santé', 'continuité', 'commune']
  },
  {
    id: 'cmd-statistiques-correlations-d3',
    moduleId: 'DASHBOARD',
    subModuleId: 'dash_statistiques_d3',
    title: 'Analyse Statistique D3 : Corrélations Budget ↔ Ratio Personnel ↔ Résultats',
    category: 'PILOTAGE',
    description: 'Régression MCO, matrices de Pearson et projections stratégiques 2026-2029 pour décideurs MEN',
    keywords: ['statistique', 'corrélation', 'd3', 'régression', 'budget', 'ratio', 'résultats', 'projection', 'planification']
  },
  {
    id: 'cmd-observatoire-qualite',
    moduleId: 'RAPPORTS',
    subModuleId: 'rap_observatoire_qualite',
    title: 'Observatoire Qualité, Fiabilité des Données & Rapports Inter-Modules',
    category: 'PILOTAGE',
    description: 'Indices IQSE & IFD temps réel, corrélations d\'anticipation entre modules, scorecard 8 DREN et simulateur de planification',
    keywords: ['qualité', 'fiabilité', 'statistiques', 'iqse', 'ifd', 'observatoire', 'anticipation', 'planification', 'rapports croisés']
  },
  {
    id: 'cmd-camos-primature-3d',
    moduleId: 'CAMOS_PRIMATURE',
    subModuleId: 'camos_cockpit_3d',
    title: 'CAMOS Primature — Cockpit 3D Spatial & PSEF / FCSE',
    category: 'PILOTAGE',
    description: 'Tableau de bord 3D Primature : 6 ministères, 8 bailleurs PTF FCSE, 8 DREN/URSE, ANFICT, villages & approbations SIGMAP',
    keywords: ['camos', 'primature', 'fcse', 'psef', 'ptsef', '3d', 'ptf', 'anfict', 'cgdes', 'sigmap', 'arcop', 'mesri', 'mjcas', 'mfpte']
  },
  {
    id: 'cmd-camos-approbations',
    moduleId: 'CAMOS_PRIMATURE',
    subModuleId: 'camos_marches_approbations',
    title: 'CAMOS eGov — Chaînes d\'Approbation SIGMAP, ANFICT & Trésor',
    category: 'COLLABORATION',
    description: 'Visas pas-à-pas URSE, CAMOS Primature, ANO PTF/DGCMP et déblocage comptes BCEAO',
    keywords: ['camos', 'approbation', 'visa', 'sigmap', 'arcop', 'ano', 'bceao', 'marché', 'anfict']
  },
  {
    id: 'cmd-camos-eportail',
    moduleId: 'CAMOS_PRIMATURE',
    subModuleId: 'camos_interop_eportail',
    title: 'CAMOS e-Portail & Passerelles Interministérielles Temps Réel',
    category: 'PILOTAGE',
    description: 'Flux SIGEA-MEN directs, sous-entités MFIN/MFPTE/MESRI/MJCAS/ANFICT et formulaires e-Portail hors-ligne',
    keywords: ['e-portail', 'eportail', 'camos', 'interopérabilité', 'mjcas', 'mesri', 'anfict', 'api', 'formulaire']
  },
  {
    id: 'cmd-camos-dialogue',
    moduleId: 'CAMOS_PRIMATURE',
    subModuleId: 'camos_dialogue_acteurs',
    title: 'CAMOS Dialogue Multi-Acteurs — Demandes d\'Info & Suggestions',
    category: 'COLLABORATION',
    description: 'Radar proactif d\'interpellation, demandes de justification, boîte à suggestions et transfert Messagerie SIGEA',
    keywords: ['dialogue', 'suggestion', 'demande', 'camos', 'acteurs', 'messagerie', 'relance']
  },
  {
    id: 'cmd-camos-acteurs-defis',
    moduleId: 'CAMOS_PRIMATURE',
    subModuleId: 'camos_acteurs_defis',
    title: 'CAMOS Observatoire Performance, Défis & Solutions par Acteur',
    category: 'PILOTAGE',
    description: 'Scores consolidés des 18 acteurs (6 ministères, 8 DREN/URSE, ANFICT, CGDES, PTF), défis identifiés et solutions en cours',
    keywords: ['performance', 'défis', 'solutions', 'camos', 'acteurs', 'dren', 'urse', 'goulots']
  },
  {
    id: 'cmd-camos-gouvernance-protocoles',
    moduleId: 'CAMOS_PRIMATURE',
    subModuleId: 'camos_gouvernance_echanges',
    title: 'CAMOS Salle Gouvernance PSEF, Arbitrage N+1 & Protocoles Interministériels',
    category: 'COLLABORATION',
    description: '4 organes COPIL/CTNC/RSC, simulateur d’arbitrage budgétaire N+1 et signature de pactes interministériels',
    keywords: ['gouvernance', 'copil', 'arbitrage', 'protocole', 'interministériel', 'camos', 'budget']
  }
];

export const GlobalCommandPalette: React.FC<GlobalCommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigateToModule
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Filtrage intelligent
  const filtered = COMMAND_LIST.filter(cmd => {
    if (!query.trim()) return true;
    const q = query.toLowerCase().trim();
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.description.toLowerCase().includes(q) ||
      cmd.keywords.some(k => k.toLowerCase().includes(q))
    );
  });

  // Gestion des flèches clavier et Entrée
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (filtered.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const handleSelect = (cmd: CommandItem) => {
    onNavigateToModule(cmd.moduleId, cmd.subModuleId);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Champ de recherche principal */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-200 bg-slate-50">
          <Search className="w-5 h-5 text-amber-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Rechercher un module, action ou indicateur... (ex: RH, Paie, Risques, Archives)"
            className="w-full bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-mono text-slate-500 font-bold">
            Échap
          </kbd>
        </div>

        {/* Liste des résultats de commande */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              Aucun module ou indicateur trouvé pour « {query} »
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  onClick={() => handleSelect(cmd)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Command className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                          {cmd.title}
                        </span>
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                            isSelected
                              ? 'bg-white/25 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {cmd.category}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] truncate mt-0.5 ${
                          isSelected ? 'text-white/90' : 'text-slate-500'
                        }`}
                      >
                        {cmd.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    {cmd.shortcut && (
                      <kbd
                        className={`hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {cmd.shortcut}
                      </kbd>
                    )}
                    <ArrowRight
                      className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-400'}`}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pied de la palette avec légende */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 font-medium">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="font-mono bg-white border border-slate-300 px-1 rounded text-[10px] mr-1">↑↓</kbd>
              Naviguer
            </span>
            <span>
              <kbd className="font-mono bg-white border border-slate-300 px-1 rounded text-[10px] mr-1">Entrée</kbd>
              Sélectionner
            </span>
          </div>
          <span className="font-mono text-[10px] text-amber-800">
            SIGEA-MEN · Raccourcis Globaux
          </span>
        </div>
      </div>
    </div>
  );
};
