import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  Plus,
  ArrowRight,
  TrendingDown,
  FileText,
  Building2,
  Layers,
  ChevronRight,
  Sparkles,
  Download,
  Check
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { D3RiskHeatmapByRegion } from './D3RiskHeatmapByRegion';

export interface VulnerabiliteCartographiee {
  id: string;
  codeVuln: string;
  direction: 'DRH' | 'DAF' | 'DEP' | 'DREN' | 'INSPECTION' | 'LOGISTIQUE';
  section: 'Budget & Dépenses' | 'Personnel & Carrières' | 'Pédagogie & Examens' | 'Infrastructures & Logistique' | 'Système & Données';
  intitule: string;
  description: string;
  probabilite: 1 | 2 | 3 | 4 | 5; // 1 (rare) à 5 (quasi certain)
  impact: 1 | 2 | 3 | 4 | 5;      // 1 (mineur) à 5 (catastrophique)
  scoreBrut: number; // proba * impact
  niveauCriticite: 'CRITIQUE' | 'ELEVE' | 'MOYEN' | 'FAIBLE';
  mesuresCorrectives: {
    id: string;
    description: string;
    responsable: string;
    delaiDate: string;
    avancementPct: number;
    statut: 'A_INITIER' | 'EN_COURS' | 'REALISE' | 'VALIDE_AUDIT';
    preuveExecution?: string;
  }[];
  dateDerniereEvaluation: string;
}

interface MatriceDynamiqueDesRisquesProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const MatriceDynamiqueDesRisques: React.FC<MatriceDynamiqueDesRisquesProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const [vulnerabilites, setVulnerabilites] = useState<VulnerabiliteCartographiee[]>([
    {
      id: 'VUL-2026-001',
      codeVuln: 'VULN-DAF-BUD-01',
      direction: 'DAF',
      section: 'Budget & Dépenses',
      intitule: 'Rupture de trésorerie sur l\'approvisionnement d\'urgence des cantines scolaires',
      description: 'Lenteur du circuit d\'engagement entraînant un retard de livraison des céréales dans 84 écoles primaires rurales.',
      probabilite: 4,
      impact: 5,
      scoreBrut: 20,
      niveauCriticite: 'CRITIQUE',
      mesuresCorrectives: [
        {
          id: 'MC-01',
          description: 'Mise en place d\'une régie d\'avance trimestrielle déléguée aux chefs de division DAF',
          responsable: 'M. Dan Baba (Chef Comptable DAF)',
          delaiDate: '2026-04-15',
          avancementPct: 80,
          statut: 'EN_COURS',
          preuveExecution: 'Arrêté d\'ouverture de régie N°082-2026'
        },
        {
          id: 'MC-02',
          description: 'Alerte automatisée SIGEA en cas de solde cantine sous le seuil d\'alerte de 15 jours de vivres',
          responsable: 'Ingénieur SIGEA DSI',
          delaiDate: '2026-03-30',
          avancementPct: 100,
          statut: 'VALIDE_AUDIT',
          preuveExecution: 'Module Notification déployé en prod'
        }
      ],
      dateDerniereEvaluation: '2026-03-20'
    },
    {
      id: 'VUL-2026-002',
      codeVuln: 'VULN-DRH-CAR-02',
      direction: 'DRH',
      section: 'Personnel & Carrières',
      intitule: 'Incohérence entre les nominations physiques et le répertoire ministériel',
      description: 'Présence d\'enseignants sur des postes non homologués par l\'organigramme officiel (décret 2021-349).',
      probabilite: 3,
      impact: 4,
      scoreBrut: 12,
      niveauCriticite: 'ELEVE',
      mesuresCorrectives: [
        {
          id: 'MC-03',
          description: 'Audit de conformité automatique croisant matricules et fiches de poste',
          responsable: 'Mme Zeinabou Mahamane (Inspectrice DCC)',
          delaiDate: '2026-04-30',
          avancementPct: 65,
          statut: 'EN_COURS'
        }
      ],
      dateDerniereEvaluation: '2026-03-18'
    },
    {
      id: 'VUL-2026-003',
      codeVuln: 'VULN-DEP-DON-03',
      direction: 'DEP',
      section: 'Système & Données',
      intitule: 'Retard de consolidation des données de carte scolaire pour les zones transfrontalières',
      description: 'Difficulté d\'accès aux écoles de Tillabéri et Diffa pour le recensement exhaustif des effectifs.',
      probabilite: 3,
      impact: 3,
      scoreBrut: 9,
      niveauCriticite: 'MOYEN',
      mesuresCorrectives: [
        {
          id: 'MC-04',
          description: 'Déploiement du module SIGEA Offline Sync sur tablettes sécurisées pour les inspecteurs de zone',
          responsable: 'Division Statistique DEP',
          delaiDate: '2026-04-10',
          avancementPct: 90,
          statut: 'EN_COURS',
          preuveExecution: '120 tablettes synchronisées au chef-lieu'
        }
      ],
      dateDerniereEvaluation: '2026-03-22'
    },
    {
      id: 'VUL-2026-004',
      codeVuln: 'VULN-LOG-INF-04',
      direction: 'LOGISTIQUE',
      section: 'Infrastructures & Logistique',
      intitule: 'Vulnérabilité aux intempéries des classes sous paillote (incendies & vents de poussière)',
      description: 'Risque récurrent de destruction brutale des structures temporaires en saison sèche et chaude.',
      probabilite: 5,
      impact: 4,
      scoreBrut: 20,
      niveauCriticite: 'CRITIQUE',
      mesuresCorrectives: [
        {
          id: 'MC-05',
          description: 'Programme prioritaire de substitution par des modules préfabriqués ignifugés (Zéro Paillote)',
          responsable: 'Direction des Équipements / DAF',
          delaiDate: '2026-06-30',
          avancementPct: 45,
          statut: 'EN_COURS'
        }
      ],
      dateDerniereEvaluation: '2026-03-15'
    }
  ]);

  const [filterDirection, setFilterDirection] = useState<string>('TOUTES');
  const [filterCriticite, setFilterCriticite] = useState<string>('TOUTES');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVuln, setSelectedVuln] = useState<VulnerabiliteCartographiee | null>(null);

  // Formulaire d'ajout
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDirection, setNewDirection] = useState<'DRH' | 'DAF' | 'DEP' | 'DREN' | 'INSPECTION' | 'LOGISTIQUE'>('DAF');
  const [newSection, setNewSection] = useState<VulnerabiliteCartographiee['section']>('Budget & Dépenses');
  const [newIntitule, setNewIntitule] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newProba, setNewProba] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [newImpact, setNewImpact] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [newMesure, setNewMesure] = useState('');
  const [newResp, setNewResp] = useState('');

  // Statistiques calculées
  const stats = useMemo(() => {
    const total = vulnerabilites.length;
    const critiques = vulnerabilites.filter(v => v.niveauCriticite === 'CRITIQUE').length;
    const eleves = vulnerabilites.filter(v => v.niveauCriticite === 'ELEVE').length;
    const allMesures = vulnerabilites.flatMap(v => v.mesuresCorrectives);
    const mesuresValidees = allMesures.filter(m => m.statut === 'VALIDE_AUDIT' || m.avancementPct === 100).length;
    const tauxMitigation = allMesures.length > 0 ? Math.round((mesuresValidees / allMesures.length) * 100) : 0;
    return { total, critiques, eleves, totalMesures: allMesures.length, mesuresValidees, tauxMitigation };
  }, [vulnerabilites]);

  const filteredVulns = useMemo(() => {
    return vulnerabilites.filter(v => {
      if (filterDirection !== 'TOUTES' && v.direction !== filterDirection) return false;
      if (filterCriticite !== 'TOUTES' && v.niveauCriticite !== filterCriticite) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          v.intitule.toLowerCase().includes(q) ||
          v.codeVuln.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.section.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vulnerabilites, filterDirection, filterCriticite, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header cartographie */}
      <div className="p-6 rounded-2xl bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-sm border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                Direction du Contrôle Interne et de l'Audit (DCIA)
              </span>
              <span className="text-xs text-slate-400">· Matrice Dynamique COSO / MEN</span>
            </div>
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2.5">
              <ShieldAlert className="w-6 h-6 text-amber-400" />
              Matrice Dynamique des Risques & Vulnérabilités par Direction
            </h2>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Cartographie en temps réel des risques opérationnels, budgétaires et réglementaires du Ministère de l'Éducation Nationale, avec pilotage automatisé des plans d'atténuation et indicateurs d'efficacité résiduelle.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            Identifier une Vulnérabilité
          </button>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Vulnérabilités</span>
            <p className="text-2xl font-black text-white mt-0.5">{stats.total}</p>
            <span className="text-[10px] text-slate-400">Cartographiées</span>
          </div>

          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
            <span className="text-[10px] uppercase font-bold text-rose-300">Risques Critiques</span>
            <p className="text-2xl font-black text-rose-400 mt-0.5">{stats.critiques}</p>
            <span className="text-[10px] text-rose-300 font-semibold">Action d'urgence requise</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <span className="text-[10px] uppercase font-bold text-amber-300">Mesures Correctives</span>
            <p className="text-2xl font-black text-amber-300 mt-0.5">{stats.totalMesures}</p>
            <span className="text-[10px] text-amber-200">{stats.mesuresValidees} validées ou auditées</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-[10px] uppercase font-bold text-emerald-300">Taux de Mitigation</span>
            <p className="text-2xl font-black text-emerald-400 mt-0.5">{stats.tauxMitigation}%</p>
            <span className="text-[10px] text-emerald-300 font-semibold">Risque résiduel maîtrisé</span>
          </div>
        </div>
      </div>

      {/* Tableau de Bord Visuel D3.js : Heatmap des Risques par Région Administrative */}
      <D3RiskHeatmapByRegion />

      {/* Matrice Visuelle 5x5 Heatmap & Filtres */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Heatmap 5x5 */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Matrice de Criticité 5 × 5
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Probabilité (vertical) × Impact (horizontal)
            </p>
          </div>

          {/* Grille 5x5 interactive */}
          <div className="space-y-1">
            {[5, 4, 3, 2, 1].map(p => (
              <div key={p} className="flex items-center gap-1">
                <span className="w-5 text-[10px] font-bold text-slate-400 text-center">P{p}</span>
                {[1, 2, 3, 4, 5].map(i => {
                  const score = p * i;
                  const count = vulnerabilites.filter(v => v.probabilite === p && v.impact === i).length;
                  let bg = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  if (score >= 15) bg = 'bg-rose-500 text-white font-black border-rose-600';
                  else if (score >= 10) bg = 'bg-amber-400 text-slate-950 font-bold border-amber-500';
                  else if (score >= 5) bg = 'bg-yellow-100 text-yellow-800 border-yellow-200';

                  return (
                    <div
                      key={i}
                      className={`flex-1 h-9 rounded-lg border flex items-center justify-center text-xs transition-transform hover:scale-105 cursor-pointer ${bg}`}
                      title={`Probabilité: ${p}, Impact: ${i} (Score: ${score}) - ${count} risque(s)`}
                    >
                      {count > 0 ? count : ''}
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="flex items-center gap-1 pt-1 pl-6 text-[10px] text-slate-400 font-bold justify-between">
              <span>I1</span><span>I2</span><span>I3</span><span>I4</span><span>I5 (Impact)</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-bold pt-2 border-t border-slate-100 text-slate-500">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span> Critique (&ge;15)</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span> Élevé (10-14)</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-300 inline-block"></span> Moyen/Faible (&lt;10)</span>
          </div>
        </div>

        {/* Liste détaillée des vulnérabilités et suivi des mesures */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher par intitulé, direction, section..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 w-full"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={filterDirection}
                onChange={e => setFilterDirection(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="TOUTES">Toutes Directions</option>
                <option value="DAF">DAF</option>
                <option value="DRH">DRH</option>
                <option value="DEP">DEP</option>
                <option value="DREN">DREN</option>
                <option value="LOGISTIQUE">LOGISTIQUE</option>
              </select>

              <select
                value={filterCriticite}
                onChange={e => setFilterCriticite(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="TOUTES">Toutes Criticités</option>
                <option value="CRITIQUE">Critique</option>
                <option value="ELEVE">Élevé</option>
                <option value="MOYEN">Moyen</option>
              </select>
            </div>
          </div>

          {/* Liste des vulnérabilités */}
          <div className="space-y-3">
            {filteredVulns.map(v => (
              <div
                key={v.id}
                onClick={() => setSelectedVuln(v)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  selectedVuln?.id === v.id
                    ? 'border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                      {v.codeVuln}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
                      {v.direction} · {v.section}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase self-start sm:self-auto ${
                      v.niveauCriticite === 'CRITIQUE'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : v.niveauCriticite === 'ELEVE'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}
                  >
                    Score {v.scoreBrut} / 25 · {v.niveauCriticite}
                  </span>
                </div>

                <h4 className="font-bold text-xs text-slate-900 mt-2">{v.intitule}</h4>
                <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{v.description}</p>

                {/* Mesures correctives associées */}
                <div className="mt-3 pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500 font-medium">
                    {v.mesuresCorrectives.length} mesure(s) corrective(s) suivie(s)
                  </span>

                  <div className="flex items-center gap-2">
                    {v.mesuresCorrectives.map(m => (
                      <span
                        key={m.id}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          m.statut === 'VALIDE_AUDIT'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {m.responsable.split(' ')[0]} : {m.avancementPct}%
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Détails & Suivi Mesures Correctives */}
      {selectedVuln && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                  {selectedVuln.codeVuln}
                </span>
                <h3 className="font-bold text-base text-slate-900 mt-1">{selectedVuln.intitule}</h3>
                <span className="text-slate-500 text-[11px]">
                  Direction {selectedVuln.direction} · Section {selectedVuln.section} · Évalué le {selectedVuln.dateDerniereEvaluation}
                </span>
              </div>
              <button
                onClick={() => setSelectedVuln(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
              <span className="font-bold block mb-1">Description & Risque Opérationnel :</span>
              {selectedVuln.description}
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 text-xs flex items-center justify-between">
                <span>Plan d'Actions & Mesures Correctives Automatisées :</span>
                <span className="text-slate-500 font-normal">Validation DCIA / Direction</span>
              </h4>

              {selectedVuln.mesuresCorrectives.map(mesure => (
                <div key={mesure.id} className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{mesure.description}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        mesure.statut === 'VALIDE_AUDIT'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {mesure.statut === 'VALIDE_AUDIT' ? '✓ Validé Audit' : 'En exécution'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                    <div>Responsable : <strong className="text-slate-800">{mesure.responsable}</strong></div>
                    <div>Délai impératif : <strong className="text-slate-800">{mesure.delaiDate}</strong></div>
                  </div>

                  {/* Progression */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                      <span>Avancement :</span>
                      <span>{mesure.avancementPct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all"
                        style={{ width: `${mesure.avancementPct}%` }}
                      ></div>
                    </div>
                  </div>

                  {mesure.preuveExecution && (
                    <div className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                      Preuve / Livrable : {mesure.preuveExecution}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedVuln(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajout d'une vulnérabilité */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Cartographier une Nouvelle Vulnérabilité
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const score = newProba * newImpact;
                const criticite: VulnerabiliteCartographiee['niveauCriticite'] =
                  score >= 15 ? 'CRITIQUE' : score >= 10 ? 'ELEVE' : score >= 5 ? 'MOYEN' : 'FAIBLE';

                const newV: VulnerabiliteCartographiee = {
                  id: `VUL-2026-${String(vulnerabilites.length + 1).padStart(3, '0')}`,
                  codeVuln: `VULN-${newDirection}-${String(vulnerabilites.length + 1).padStart(2, '0')}`,
                  direction: newDirection,
                  section: newSection,
                  intitule: newIntitule,
                  description: newDesc,
                  probabilite: newProba,
                  impact: newImpact,
                  scoreBrut: score,
                  niveauCriticite: criticite,
                  mesuresCorrectives: newMesure
                    ? [
                        {
                          id: `MC-${Date.now()}`,
                          description: newMesure,
                          responsable: newResp || `${currentUser.prenom} ${currentUser.nom}`,
                          delaiDate: '2026-05-30',
                          avancementPct: 15,
                          statut: 'EN_COURS'
                        }
                      ]
                    : [],
                  dateDerniereEvaluation: new Date().toISOString().slice(0, 10)
                };

                setVulnerabilites([newV, ...vulnerabilites]);
                setShowAddModal(false);
                setNewIntitule('');
                setNewDesc('');
                setNewMesure('');
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Direction :</label>
                  <select
                    value={newDirection}
                    onChange={e => setNewDirection(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="DAF">DAF</option>
                    <option value="DRH">DRH</option>
                    <option value="DEP">DEP</option>
                    <option value="DREN">DREN</option>
                    <option value="LOGISTIQUE">LOGISTIQUE</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Section Métier :</label>
                  <select
                    value={newSection}
                    onChange={e => setNewSection(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Budget & Dépenses">Budget & Dépenses</option>
                    <option value="Personnel & Carrières">Personnel & Carrières</option>
                    <option value="Pédagogie & Examens">Pédagogie & Examens</option>
                    <option value="Infrastructures & Logistique">Infrastructures & Logistique</option>
                    <option value="Système & Données">Système & Données</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Intitulé de la Vulnérabilité :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Défaut de traçabilité des consommations de carburant..."
                  value={newIntitule}
                  onChange={e => setNewIntitule(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description Détaillée :</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Circonstances, causes racines constatées et risques..."
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Probabilité (1 à 5) :</label>
                  <select
                    value={newProba}
                    onChange={e => setNewProba(Number(e.target.value) as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white font-bold"
                  >
                    <option value={1}>1 - Rare</option>
                    <option value={2}>2 - Peu probable</option>
                    <option value={3}>3 - Possible</option>
                    <option value={4}>4 - Probable</option>
                    <option value={5}>5 - Quasi certain</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Impact (1 à 5) :</label>
                  <select
                    value={newImpact}
                    onChange={e => setNewImpact(Number(e.target.value) as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white font-bold"
                  >
                    <option value={1}>1 - Négligeable</option>
                    <option value={2}>2 - Mineur</option>
                    <option value={3}>3 - Modéré</option>
                    <option value={4}>4 - Majeur</option>
                    <option value={5}>5 - Catastrophique</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mesure Corrective Initiale :</label>
                <input
                  type="text"
                  placeholder="Action immédiate prescrite..."
                  value={newMesure}
                  onChange={e => setNewMesure(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer shadow-xs"
                >
                  Enregistrer dans la Matrice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
