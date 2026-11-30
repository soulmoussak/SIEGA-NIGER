// Module Gestion des Recrutements Enseignants - SIGEA Niger
// Automatisation de la publication des appels d'offres de postes,
// réception des candidatures, suivi de sélection et intégration RH des nouveaux agents

import React, { useState, useMemo } from 'react';
import {
  UserPlus,
  Briefcase,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  Users,
  Building2,
  Calendar,
  Sparkles,
  Download,
  Printer,
  ChevronRight,
  ShieldCheck,
  Check,
  X,
  PlusCircle,
  Award,
  Send,
  Eye,
  GraduationCap
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';

export interface AppelOffrePoste {
  id: string;
  reference: string;
  titre: string;
  typeRecrutement: 'CONCOURS_DIRECT' | 'CONTRACTUEL_ETAT' | 'APPEL_URGENCE_ZONES';
  discipline: string;
  niveauEnseignement: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'FRANCO_ARABE';
  postesOuverts: number;
  regionAffectation: string;
  dateOuverture: string;
  dateCloture: string;
  statut: 'OUVERT' | 'EN_EVALUATION' | 'DELIBERE' | 'CLOS';
  candidaturesRecues: number;
}

export interface CandidatRecrutement {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  genre: 'M' | 'F';
  diplome: string;
  appelOffreId: string;
  statut: 'DEPOSE' | 'ADMISSIBLE' | 'ADMIS_DEFINITIF' | 'REJETE';
  noteEcrit: number;
  noteOral: number;
  matriculeAttribue?: string;
  etablissementAffecte?: string;
}

interface ModuleRecrutementEnseignantsProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleRecrutementEnseignants: React.FC<ModuleRecrutementEnseignantsProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'APPELS_OFFRES' | 'CANDIDATURES' | 'DELIBERATIONS' | 'INTEGRATION_RH'>('APPELS_OFFRES');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [isNewAppelModalOpen, setIsNewAppelModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'recrut_candidats') setActiveTab('CANDIDATURES');
    else if (activeSubModule === 'recrut_delib') setActiveTab('DELIBERATIONS');
    else if (activeSubModule === 'recrut_integration') setActiveTab('INTEGRATION_RH');
    else if (activeSubModule === 'recrut_appels') setActiveTab('APPELS_OFFRES');
  }, [activeSubModule]);

  // Appels d'offres
  const [appels, setAppels] = useState<AppelOffrePoste[]>([
    {
      id: 'APP-2026-01',
      reference: 'AVIS-REC-DGRH-2026-004',
      titre: 'Recrutement National de 3 500 Instituteurs Adjoints Contractuels',
      typeRecrutement: 'CONTRACTUEL_ETAT',
      discipline: 'Enseignement Fondamental Général',
      niveauEnseignement: 'PRIMAIRE',
      postesOuverts: 3500,
      regionAffectation: 'National (8 Régions)',
      dateOuverture: '15/01/2026',
      dateCloture: '28/02/2026',
      statut: 'OUVERT',
      candidaturesRecues: 8420
    },
    {
      id: 'APP-2026-02',
      reference: 'AVIS-REC-DGRH-2026-005',
      titre: 'Concours Direct d\'Entrée dans le Corps des Professeurs de Mathématiques et PC',
      typeRecrutement: 'CONCOURS_DIRECT',
      discipline: 'Mathématiques & Sciences Physiques',
      niveauEnseignement: 'COLLEGE',
      postesOuverts: 800,
      regionAffectation: 'Maradi, Zinder & Tahoua',
      dateOuverture: '01/02/2026',
      dateCloture: '15/03/2026',
      statut: 'OUVERT',
      candidaturesRecues: 1950
    },
    {
      id: 'APP-2026-03',
      reference: 'AVIS-REC-DGRH-2026-002',
      titre: 'Appel Spécial Postes Ruraux Enclavés du Nord et de l\'Est',
      typeRecrutement: 'APPEL_URGENCE_ZONES',
      discipline: 'Toutes Disciplines Secondaires',
      niveauEnseignement: 'LYCEE',
      postesOuverts: 450,
      regionAffectation: 'Agadez & Diffa',
      dateOuverture: '05/01/2026',
      dateCloture: '10/02/2026',
      statut: 'EN_EVALUATION',
      candidaturesRecues: 620
    }
  ]);

  // Candidats
  const [candidats, setCandidats] = useState<CandidatRecrutement[]>([
    {
      id: 'CND-01',
      nom: 'Garba',
      prenom: 'Abdou',
      dateNaissance: '12/03/1998',
      genre: 'M',
      diplome: 'Licence en Mathématiques (UAM Niamey)',
      appelOffreId: 'APP-2026-02',
      statut: 'ADMIS_DEFINITIF',
      noteEcrit: 16.5,
      noteOral: 17.0,
      matriculeAttribue: 'ENS-NER-14021',
      etablissementAffecte: 'CEG Magaria 1 (Zinder)'
    },
    {
      id: 'CND-02',
      nom: 'Saley',
      prenom: 'Haoua',
      dateNaissance: '28/07/2000',
      genre: 'F',
      diplome: 'Baccalauréat + Certificat ENI Maradi',
      appelOffreId: 'APP-2026-01',
      statut: 'ADMISSIBLE',
      noteEcrit: 15.0,
      noteOral: 0
    },
    {
      id: 'CND-03',
      nom: 'Moussa',
      prenom: 'Adamou',
      dateNaissance: '19/11/1996',
      genre: 'M',
      diplome: 'Master Physique Appliquée',
      appelOffreId: 'APP-2026-03',
      statut: 'ADMIS_DEFINITIF',
      noteEcrit: 18.0,
      noteOral: 18.5,
      matriculeAttribue: 'ENS-NER-14022',
      etablissementAffecte: 'Lycée Bilma (Agadez)'
    }
  ]);

  // Formulaire nouvel appel
  const [nouvelAppel, setNouvelAppel] = useState({
    titre: '',
    typeRecrutement: 'CONTRACTUEL_ETAT' as const,
    discipline: '',
    niveauEnseignement: 'PRIMAIRE' as const,
    postesOuverts: 100,
    regionAffectation: 'National',
    dateCloture: '2026-04-30'
  });

  const handleCreerAppel = (e: React.FormEvent) => {
    e.preventDefault();
    const cree: AppelOffrePoste = {
      id: `APP-2026-0${appels.length + 1}`,
      reference: `AVIS-REC-DGRH-2026-0${appels.length + 6}`,
      titre: nouvelAppel.titre,
      typeRecrutement: nouvelAppel.typeRecrutement,
      discipline: nouvelAppel.discipline,
      niveauEnseignement: nouvelAppel.niveauEnseignement,
      postesOuverts: Number(nouvelAppel.postesOuverts),
      regionAffectation: nouvelAppel.regionAffectation,
      dateOuverture: new Date().toLocaleDateString('fr-FR'),
      dateCloture: nouvelAppel.dateCloture,
      statut: 'OUVERT',
      candidaturesRecues: 0
    };
    setAppels([cree, ...appels]);
    setIsNewAppelModalOpen(false);
    showToast('Appel d\'offres publié sur le portail public du Ministère et notifié aux 8 DREN.');
  };

  // Validation d'intégration RH
  const handleIntegrerRH = (candidatId: string) => {
    const matriculeGenere = `ENS-NER-${Math.floor(14000 + Math.random() * 900)}`;
    setCandidats(candidats.map(c => {
      if (c.id === candidatId) {
        return {
          ...c,
          statut: 'ADMIS_DEFINITIF',
          matriculeAttribue: matriculeGenere,
          etablissementAffecte: 'École Primaire Pilote Zinder Centre'
        };
      }
      return c;
    }));
    showToast(`Candidat intégré avec succès ! Matricule républicain attribué : ${matriculeGenere}`);
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="STAFF_ETABLISSEMENT"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Gestion des Recrutements Enseignants & Intégration RH"
      />

      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-100 text-blue-800 font-mono">
                DGRH · GESTION PRÉVISIONNELLE DES EMPLOIS ET COMPÉTENCES (GPEC)
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                CAMPAGNE NATIONALE DE RENTRÉE 2026
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <UserPlus className="w-7 h-7 text-blue-700" />
              Recrutement & Intégration des Nouveaux Enseignants
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Portail centralisé de publication des avis de recrutement, gestion numérique des candidatures, délibération des commissions et attribution automatique des matricules républicains.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsNewAppelModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Publier un Appel de Recrutement</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-medium text-blue-800 block">Postes Ouverts</span>
            <div className="text-xl font-black text-blue-900 mt-0.5">
              {appels.reduce((acc, a) => acc + a.postesOuverts, 0).toLocaleString()} Postes
            </div>
            <span className="text-[10px] text-blue-700">Quota national 2026</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-medium text-purple-800 block">Dossiers Reçus</span>
            <div className="text-xl font-black text-purple-900 mt-0.5">
              {appels.reduce((acc, a) => acc + a.candidaturesRecues, 0).toLocaleString()}
            </div>
            <span className="text-[10px] text-purple-700">Dépôts dématérialisés</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-medium text-emerald-800 block">Admis Intégrés</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">
              {candidats.filter(c => c.statut === 'ADMIS_DEFINITIF').length} Enseignants
            </div>
            <span className="text-[10px] text-emerald-700">Matricule généré</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-medium text-amber-800 block">Zones Prioritaires</span>
            <div className="text-xl font-black text-amber-900 mt-0.5">450 Postes Nord/Est</div>
            <span className="text-[10px] text-amber-700">Prime d'affectation</span>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">✕</button>
        </div>
      )}

      {/* Barre d'onglets */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('APPELS_OFFRES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'APPELS_OFFRES'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>1. Appels de Recrutement ({appels.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CANDIDATURES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CANDIDATURES'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>2. Dossiers Candidats ({candidats.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('DELIBERATIONS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'DELIBERATIONS'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award className="w-4 h-4 text-purple-700" />
          <span>3. Commissions & Délibérations</span>
        </button>

        <button
          onClick={() => setActiveTab('INTEGRATION_RH')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'INTEGRATION_RH'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserPlus className="w-4 h-4 text-emerald-700" />
          <span>4. Intégration RH & Affectation Définitive</span>
        </button>
      </div>

      {/* --- ONGLET 1: APPELS D'OFFRES --- */}
      {activeTab === 'APPELS_OFFRES' && (
        <div className="space-y-3">
          {appels.map((appel) => (
            <div
              key={appel.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-400 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">{appel.reference}</span>
                  <span className="font-bold text-sm text-slate-900">{appel.titre}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    appel.statut === 'OUVERT' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {appel.statut}
                  </span>
                </div>

                <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Type : <strong>{appel.typeRecrutement.replace(/_/g, ' ')}</strong></span>
                  <span>Discipline : {appel.discipline}</span>
                  <span>Région : {appel.regionAffectation}</span>
                  <span>Postes : <strong className="text-blue-800">{appel.postesOuverts}</strong></span>
                </div>

                <div className="text-[11px] text-slate-500">
                  Ouvert le {appel.dateOuverture} · Clôture le <strong>{appel.dateCloture}</strong> · Candidatures enregistrées : {appel.candidaturesRecues.toLocaleString()}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => showToast(`Dossiers de candidatures ouverts pour ${appel.reference}`)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white cursor-pointer shadow-xs"
                >
                  Voir Candidatures
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- ONGLET 2: CANDIDATURES --- */}
      {activeTab === 'CANDIDATURES' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Candidat</th>
                  <th className="p-3">Diplôme / Qualification</th>
                  <th className="p-3">Appel Concours</th>
                  <th className="p-3">Notes (Écrit / Oral)</th>
                  <th className="p-3">Statut</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidats.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{c.nom} {c.prenom}</div>
                      <span className="text-[10px] text-slate-500">Né(e) le {c.dateNaissance}</span>
                    </td>
                    <td className="p-3 text-slate-700 font-medium">{c.diplome}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-600">{c.appelOffreId}</td>
                    <td className="p-3 text-slate-700">
                      <div>Écrit : <strong>{c.noteEcrit}/20</strong></div>
                      <div>Oral : <strong>{c.noteOral > 0 ? `${c.noteOral}/20` : 'En attente'}</strong></div>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        c.statut === 'ADMIS_DEFINITIF' ? 'bg-emerald-100 text-emerald-800' :
                        c.statut === 'ADMISSIBLE' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {c.statut.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {c.statut === 'ADMISSIBLE' && (
                        <button
                          onClick={() => handleIntegrerRH(c.id)}
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                        >
                          Valider Admission
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- ONGLET 3: COMMISSIONS & DÉLIBÉRATIONS --- */}
      {activeTab === 'DELIBERATIONS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-purple-700" />
            Procès-Verbaux des Jurys de Recrutement Officiels (DGRH Niger)
          </h3>
          <p className="text-xs text-slate-600">
            Les délibérations font foi pour l'intégration automatique dans le fichier de solde de la Fonction Publique.
          </p>

          <div className="space-y-3 pt-2">
            {[
              { pv: 'PV-REC-2026-MATH-01', titre: 'Jury Spécial Mathématiques (800 postes pourvus)', date: '18/02/2026', statut: 'Scellé & Transmis MFP' },
              { pv: 'PV-REC-2026-FOND-02', titre: 'Jury Session Spéciale Instituteurs Bilingues', date: '04/02/2026', statut: 'Homologué' }
            ].map((p, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-bold text-slate-500">{p.pv}</span>
                  <h4 className="font-bold text-slate-900">{p.titre}</h4>
                  <span className="text-[11px] text-slate-500">Date de délibération : {p.date}</span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  {p.statut}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 4: INTÉGRATION RH --- */}
      {activeTab === 'INTEGRATION_RH' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-emerald-700" />
            Nouveaux Agents Intégrés dans la Base SIGEA (Prêts pour prise de fonction)
          </h3>

          <div className="space-y-3">
            {candidats.filter(c => c.matriculeAttribue).map((c) => (
              <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-emerald-50/50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{c.nom} {c.prenom}</div>
                  <div className="text-emerald-800 font-mono font-bold">Matricule : {c.matriculeAttribue}</div>
                  <div className="text-slate-600 mt-0.5">Affectation : {c.etablissementAffecte}</div>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  Dossier Actif SIGEA
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Nouvel Appel */}
      {isNewAppelModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-700" />
                Publication d'un Nouvel Appel de Recrutement
              </h3>
              <button onClick={() => setIsNewAppelModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreerAppel} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Titre de l'Avis de Recrutement</label>
                <input
                  type="text"
                  placeholder="Ex: Recrutement Spécial de 500 Enseignants d'Histoire-Géo"
                  value={nouvelAppel.titre}
                  onChange={(e) => setNouvelAppel({ ...nouvelAppel, titre: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Type de Recrutement</label>
                  <select
                    value={nouvelAppel.typeRecrutement}
                    onChange={(e) => setNouvelAppel({ ...nouvelAppel, typeRecrutement: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  >
                    <option value="CONTRACTUEL_ETAT">Contractuels de l'État</option>
                    <option value="CONCOURS_DIRECT">Concours Direct Fonction Publique</option>
                    <option value="APPEL_URGENCE_ZONES">Appel d'Urgence Zones Isolées</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nombre de Postes Ouverts</label>
                  <input
                    type="number"
                    min="1"
                    value={nouvelAppel.postesOuverts}
                    onChange={(e) => setNouvelAppel({ ...nouvelAppel, postesOuverts: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Discipline ou Spécialité</label>
                <input
                  type="text"
                  placeholder="Ex: Français, Mathématiques, Éducation Physique..."
                  value={nouvelAppel.discipline}
                  onChange={(e) => setNouvelAppel({ ...nouvelAppel, discipline: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewAppelModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold cursor-pointer"
                >
                  Publier l'Avis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
