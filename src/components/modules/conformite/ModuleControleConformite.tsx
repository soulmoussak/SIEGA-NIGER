/**
 * SIGEA-MEN Niger - Module 'Direction du Contrôle de la Conformité' (DCC)
 * Sous-module 'Audit de Conformité RH' automatisant le contrôle de la validité des dossiers des enseignants,
 * Matrice croisant les activités des directeurs sectoriels avec le répertoire des textes législatifs,
 * et génération des fiches d'écart de conformité automatisées pour le Secrétaire Général.
 */

import React, { useState, useMemo } from 'react';
import {
  Scale,
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Download,
  Printer,
  ChevronRight,
  Eye,
  Plus,
  AlertOctagon,
  ArrowRight,
  Sparkles,
  Building2,
  UserCheck
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  ControleConformiteService,
  DossierEnseignantConformite,
  FicheEcartConformite,
  MatriceReglementaireActivite
} from '../../../services/controleConformiteService';

interface ModuleControleConformiteProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleControleConformite: React.FC<ModuleControleConformiteProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'AUDIT_RH' | 'MATRICE_REGLEMENTAIRE' | 'FICHES_ECART_SG' | 'ALERTES_SYNTHESE'>('AUDIT_RH');

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('audit_rh') || activeSubModule.includes('rh')) setActiveTab('AUDIT_RH');
    else if (activeSubModule.includes('matrice') || activeSubModule.includes('textes')) setActiveTab('MATRICE_REGLEMENTAIRE');
    else if (activeSubModule.includes('ecarts') || activeSubModule.includes('fiches') || activeSubModule.includes('sg')) setActiveTab('FICHES_ECART_SG');
    else if (activeSubModule.includes('alertes') || activeSubModule.includes('synthese')) setActiveTab('ALERTES_SYNTHESE');
  }, [activeSubModule]);

  // Données
  const [dossiers, setDossiers] = useState<DossierEnseignantConformite[]>(() => ControleConformiteService.getDossiers());
  const [fichesEcart, setFichesEcart] = useState<FicheEcartConformite[]>(() => ControleConformiteService.getFichesEcart());
  const [matrice] = useState<MatriceReglementaireActivite[]>(() => ControleConformiteService.getMatriceReglementaire());

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtres
  const [searchDossier, setSearchDossier] = useState('');
  const [filterStatutDossier, setFilterStatutDossier] = useState('TOUS');
  const [selectedDossier, setSelectedDossier] = useState<DossierEnseignantConformite | null>(null);

  // Modal Nouvelle Fiche d'Écart
  const [showNouvelleFicheModal, setShowNouvelleFicheModal] = useState(false);
  const [ficheDir, setFicheDir] = useState<'DRH' | 'DAF' | 'DEP' | 'DREN'>('DRH');
  const [ficheAgent, setFicheAgent] = useState('');
  const [ficheMatricule, setFicheMatricule] = useState('');
  const [ficheTitre, setFicheTitre] = useState('');
  const [ficheTexte, setFicheTexte] = useState('Loi N° 2007-26 Statut Général des Fonctionnaires');
  const [ficheArticle, setFicheArticle] = useState('Article 22');
  const [ficheDesc, setFicheDesc] = useState('');
  const [ficheGravite, setFicheGravite] = useState<FicheEcartConformite['gravite']>('MAJEURE');
  const [ficheMesure, setFicheMesure] = useState('');

  // Statistiques calculées
  const statsRH = useMemo(() => {
    const total = dossiers.length;
    const conformes = dossiers.filter(d => d.statutGlobal === 'CONFORME').length;
    const manquantes = dossiers.filter(d => d.statutGlobal === 'PIECES_MANQUANTES').length;
    const perimees = dossiers.filter(d => d.statutGlobal === 'PIECES_PERIMEES').length;
    const critiques = dossiers.filter(d => d.statutGlobal === 'NON_CONFORME_CRITIQUE').length;
    const txConformiteMoyen = total > 0 ? Math.round(dossiers.reduce((acc, d) => acc + d.scoreConformite, 0) / total) : 0;
    return { total, conformes, manquantes, perimees, critiques, txConformiteMoyen };
  }, [dossiers]);

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center gap-3 animate-fade-in text-xs font-bold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bannière institutionnelle */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-sm border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                Direction du Contrôle de la Conformité (DCC)
              </span>
              <span className="text-xs text-slate-400">· Répertoire Juridique & Audit RH</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2.5">
              <Scale className="w-6 h-6 text-amber-400" />
              Direction du Contrôle de la Conformité Réglementaire & RH
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Contrôle automatisé de la légalité des dossiers administratifs du personnel enseignant, matrice de conformité croisant les activités des directions sectorielles avec la LOSEN et décrets ministériels, et émission des fiches d'écart pour arbitrage par le Secrétaire Général.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNouvelleFicheModal(true)}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Générer Fiche d'Écart SG
            </button>
          </div>
        </div>

        {/* Chiffres clés DCC */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 text-xs">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[10px] uppercase font-bold text-slate-400">Conformité RH Moyenne</span>
            <p className="text-2xl font-black text-white mt-0.5">{statsRH.txConformiteMoyen}%</p>
            <span className="text-[10px] text-emerald-400 font-semibold">{statsRH.conformes} dossiers conformes</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <span className="text-[10px] uppercase font-bold text-amber-300">Pièces Manquantes</span>
            <p className="text-2xl font-black text-amber-300 mt-0.5">{statsRH.manquantes}</p>
            <span className="text-[10px] text-amber-200">Alertes réglementaires</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <span className="text-[10px] uppercase font-bold text-purple-300">Pièces Périmées</span>
            <p className="text-2xl font-black text-purple-300 mt-0.5">{statsRH.perimees}</p>
            <span className="text-[10px] text-purple-200">Casiers & états de service</span>
          </div>

          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
            <span className="text-[10px] uppercase font-bold text-rose-300">Fiches d'Écart SG</span>
            <p className="text-2xl font-black text-rose-400 mt-0.5">{fichesEcart.length}</p>
            <span className="text-[10px] text-rose-300 font-semibold">
              {fichesEcart.filter(f => f.statut === 'TRANSMIS_SG').length} en attente de visa SG
            </span>
          </div>
        </div>
      </div>

      {/* Barre de navigation des onglets */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('AUDIT_RH')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'AUDIT_RH'
              ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4 text-indigo-600" />
          <span>1. Audit de Conformité RH ({dossiers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('MATRICE_REGLEMENTAIRE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'MATRICE_REGLEMENTAIRE'
              ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Scale className="w-4 h-4 text-emerald-600" />
          <span>2. Matrice Réglementaire & Activités Directeurs</span>
        </button>

        <button
          onClick={() => setActiveTab('FICHES_ECART_SG')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'FICHES_ECART_SG'
              ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileCheck2 className="w-4 h-4 text-rose-600" />
          <span>3. Fiches d'Écart de Conformité SG ({fichesEcart.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ALERTES_SYNTHESE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ALERTES_SYNTHESE'
              ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          <span>4. Synthèse & Alertes Automatiques</span>
        </button>
      </div>

      {/* ONGLET 1 : AUDIT DE CONFORMITÉ RH */}
      {activeTab === 'AUDIT_RH' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-indigo-600" />
                  Contrôle Automatique de la Validité des Dossiers Enseignants
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Vérification systématique de l'ordonnancement légal : diplômes académiques et pédagogiques, arrêtés de nomination et d'affectation, états de service et extrait de casier judiciaire.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchDossier}
                    onChange={e => setSearchDossier(e.target.value)}
                    placeholder="Matricule, nom, école..."
                    className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 w-52"
                  />
                </div>

                <select
                  value={filterStatutDossier}
                  onChange={e => setFilterStatutDossier(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="TOUS">Tous les statuts</option>
                  <option value="CONFORME">Conforme (100%)</option>
                  <option value="PIECES_MANQUANTES">Pièces Manquantes</option>
                  <option value="PIECES_PERIMEES">Pièces Périmées</option>
                  <option value="NON_CONFORME_CRITIQUE">Non Conforme Critique</option>
                </select>
              </div>
            </div>

            {/* Table des dossiers RH audités */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Enseignant & Matricule</th>
                    <th className="p-3">Corps & Grade</th>
                    <th className="p-3">Établissement & Région</th>
                    <th className="p-3 text-center">Score Conformité</th>
                    <th className="p-3">Contrôle des Pièces Clés</th>
                    <th className="p-3 text-center">Statut Global</th>
                    <th className="p-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dossiers
                    .filter(d => {
                      if (filterStatutDossier !== 'TOUS' && d.statutGlobal !== filterStatutDossier) return false;
                      if (!searchDossier) return true;
                      const q = searchDossier.toLowerCase();
                      return (
                        d.nomComplet.toLowerCase().includes(q) ||
                        d.matricule.toLowerCase().includes(q) ||
                        d.etablissement.toLowerCase().includes(q)
                      );
                    })
                    .map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3 font-semibold text-slate-900">
                          <div>{item.nomComplet}</div>
                          <div className="font-mono text-[11px] text-slate-500">{item.matricule}</div>
                        </td>
                        <td className="p-3 text-slate-700">
                          <div>{item.corps}</div>
                          <span className="text-[10px] text-slate-400">{item.gradeActuel}</span>
                        </td>
                        <td className="p-3 text-slate-700">
                          <div>{item.etablissement}</div>
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-medium">
                            {item.region}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`font-mono font-black text-xs px-2 py-1 rounded-lg ${
                            item.scoreConformite >= 90
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.scoreConformite >= 60
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {item.scoreConformite}%
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              item.pieces.diplomePedagogique.present ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              Diplôme Pédagogique : {item.pieces.diplomePedagogique.present ? '✓' : 'Manquant'}
                            </span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              item.pieces.arreteAffectationActuelle.present ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              Arrêté Affectation : {item.pieces.arreteAffectationActuelle.present ? '✓' : 'Non conforme'}
                            </span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              item.pieces.casierJudiciaire.conforme ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              Casier Judiciaire : {item.pieces.casierJudiciaire.conforme ? '✓' : 'Périmé'}
                            </span>
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            item.statutGlobal === 'CONFORME'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : item.statutGlobal === 'PIECES_PERIMEES'
                              ? 'bg-purple-100 text-purple-800 border border-purple-200'
                              : item.statutGlobal === 'PIECES_MANQUANTES'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-rose-100 text-rose-800 border border-rose-200'
                          }`}>
                            {item.statutGlobal.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => setSelectedDossier(item)}
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-[11px] rounded-lg transition cursor-pointer flex items-center gap-1 mx-auto"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Examiner
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : MATRICE RÉGLEMENTAIRE & ACTIVITÉS DIRECTEURS */}
      {activeTab === 'MATRICE_REGLEMENTAIRE' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-600" />
                Matrice d'Alignement Réglementaire des Directeurs Sectoriels
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Croisement continu entre les activités opérationnelles déclarées par chaque directeur et le corpus des textes législatifs (LOSEN, LOLF, Décret d'organisation 2021-349).
              </p>
            </div>

            <div className="space-y-4">
              {matrice.map(item => (
                <div key={item.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-600 text-white">
                        {item.codeDirection}
                      </span>
                      <span className="font-bold text-slate-900 text-sm">{item.nomDirection}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">Dernier contrôle : {item.dernierControle}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.statutAudit === 'CONFORME'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}>
                        Taux Conformité : {item.tauxConformiteConstaté}%
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                      <span className="font-bold text-slate-700 block">Mission de la Fiche de Poste :</span>
                      <p className="text-slate-600 leading-relaxed">{item.missionFichePoste}</p>
                      <div className="pt-2 text-[11px] text-indigo-700 font-semibold">
                        Activité : {item.activiteOperationnelle}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                      <span className="font-bold text-slate-700 block">Textes Juridiques Applicables :</span>
                      {item.textesApplicables.map((txt, idx) => (
                        <div key={idx} className="border-l-2 border-emerald-500 pl-2.5 space-y-0.5 text-[11px]">
                          <div className="font-bold text-slate-800">{txt.referenceTexte} ({txt.articlesCles})</div>
                          <p className="text-slate-500 text-[10px]">{txt.exigenceLegale}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : FICHES D'ÉCART DE CONFORMITÉ SG */}
      {activeTab === 'FICHES_ECART_SG' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-rose-600" />
                  Fiches d'Écart de Conformité Destinées au Secrétaire Général
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Alertes formelles générées suite aux audits DCC constatant une violation des textes légaux, soumises au visa et à la décision du SG.
                </p>
              </div>

              <button
                onClick={() => setShowNouvelleFicheModal(true)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Rédiger une Fiche d'Écart
              </button>
            </div>

            <div className="space-y-4">
              {fichesEcart.map(fiche => (
                <div key={fiche.id} className="p-5 rounded-2xl border border-rose-200 bg-rose-50/20 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-rose-200/60 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-rose-600 text-white">
                        {fiche.id}
                      </span>
                      <span className="font-bold text-slate-900 text-xs">{fiche.titreEcart}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">
                        {fiche.directionSectorielle}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">Créé le {fiche.dateCreation}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        fiche.statut === 'VISE_SG'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : fiche.statut === 'TRANSMIS_SG'
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {fiche.statut.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Agent ou Dossier Concerné :</span>
                      <span className="font-bold text-slate-800">{fiche.agentConcerne || 'Direction Globale'}</span>
                      {fiche.concerneMatricule && (
                        <span className="block font-mono text-[11px] text-slate-500">{fiche.concerneMatricule}</span>
                      )}
                    </div>

                    <div>
                      <span className="text-slate-500 block">Texte Juridique & Article Violé :</span>
                      <span className="font-bold text-rose-800">{fiche.texteJuridiqueViole}</span>
                      <span className="block text-[11px] text-slate-600">{fiche.articleTexte}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 block">Délai & Mesure Requise :</span>
                      <span className="font-bold text-slate-800">{fiche.delaiRegularisationJours} jours impératifs</span>
                      <span className="block text-[11px] text-slate-600 truncate">{fiche.mesureCorrectiveRequise}</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs">
                    <span className="font-bold text-slate-800">Description de l'Écart : </span>
                    <span className="text-slate-600">{fiche.descriptionEcart}</span>
                  </div>

                  {fiche.visaSecretaireGeneral ? (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="font-bold text-emerald-900">
                            Visé par le Secrétaire Général ({fiche.visaSecretaireGeneral.signataire})
                          </span>
                          <span className="block text-[10px] text-emerald-700 font-mono">
                            Décision : {fiche.visaSecretaireGeneral.decision} · Empreinte : {fiche.visaSecretaireGeneral.empreinteNumerique}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] text-emerald-800 font-bold">{fiche.visaSecretaireGeneral.dateVisa}</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => {
                          ControleConformiteService.viserFicheParSG(
                            fiche.id,
                            'APPROUVE_REGULARISATION',
                            'Dr. Maman Salissou, Secrétaire Général'
                          );
                          setFichesEcart(ControleConformiteService.getFichesEcart());
                          showToast(`✓ Fiche ${fiche.id} visée avec succès par le Secrétaire Général !`);
                        }}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Apposer Visa Secrétaire Général
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 4 : SYNTHÈSE & ALERTES AUTOMATIQUES */}
      {activeTab === 'ALERTES_SYNTHESE' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Tableau de Synthèse des Alertes Réglementaires Actives
            </h3>
            <p className="text-xs text-slate-500">
              Surveillance proactive des anomalies détectées par le moteur de conformité juridique du Ministère.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
                <span className="font-bold text-xs text-rose-900 flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-rose-600" />
                  Alertes Critiques d'Incompatibilité
                </span>
                <p className="text-xs text-rose-800">
                  2 affectations sans arrêté ministériel homologué détectées dans les DRENs Diffa et Tahoua. Risque de nullité des actes scolaires et recours contentieux.
                </p>
                <button
                  onClick={() => setActiveTab('FICHES_ECART_SG')}
                  className="text-xs font-bold text-rose-700 hover:underline pt-1 inline-block"
                >
                  Voir les fiches d'écart correspondantes &rarr;
                </button>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                <span className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-600" />
                  Périssabilité des Pièces Administratives
                </span>
                <p className="text-xs text-amber-800">
                  18 bulletins n°3 de casier judiciaire ont dépassé le délai légal d'un an sans mise à jour dans les dossiers du secondaire.
                </p>
                <button
                  onClick={() => setActiveTab('AUDIT_RH')}
                  className="text-xs font-bold text-amber-700 hover:underline pt-1 inline-block"
                >
                  Consulter les dossiers concernés &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Détail Dossier Enseignant */}
      {selectedDossier && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono text-xs text-indigo-700 font-bold bg-indigo-50 px-2 py-0.5 rounded">
                  {selectedDossier.matricule}
                </span>
                <h3 className="font-bold text-base text-slate-900 mt-1">{selectedDossier.nomComplet}</h3>
                <span className="text-slate-500 text-[11px]">{selectedDossier.corps} · {selectedDossier.etablissement}</span>
              </div>
              <button onClick={() => setSelectedDossier(null)} className="text-slate-400 hover:text-slate-700 text-sm font-bold">✕</button>
            </div>

            <div className="space-y-3">
              <span className="font-bold text-slate-800 block">État Détaillé des Pièces du Dossier :</span>

              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <span>Diplôme Académique :</span>
                  <span className="font-bold text-slate-800">{selectedDossier.pieces.diplomeAcademique.ref || 'Présent'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Diplôme Professionnel Pédagogique :</span>
                  <span className={`font-bold ${selectedDossier.pieces.diplomePedagogique.present ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {selectedDossier.pieces.diplomePedagogique.ref || selectedDossier.pieces.diplomePedagogique.alerte || 'Non fourni'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Arrêté de Nomination :</span>
                  <span className="font-bold text-slate-800">{selectedDossier.pieces.arreteNomination.ref || 'Conforme'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Arrêté d'Affectation Terrain :</span>
                  <span className={`font-bold ${selectedDossier.pieces.arreteAffectationActuelle.conforme ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {selectedDossier.pieces.arreteAffectationActuelle.ref || selectedDossier.pieces.arreteAffectationActuelle.alerte}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Casier Judiciaire :</span>
                  <span className={`font-bold ${selectedDossier.pieces.casierJudiciaire.conforme ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {selectedDossier.pieces.casierJudiciaire.conforme ? 'Valide' : selectedDossier.pieces.casierJudiciaire.alerte}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedDossier(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nouvelle Fiche d'Écart */}
      {showNouvelleFicheModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-rose-600" />
                Générer une Fiche d'Écart pour le Secrétaire Général
              </h3>
              <button onClick={() => setShowNouvelleFicheModal(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                ControleConformiteService.addFicheEcart({
                  directionSectorielle: ficheDir,
                  agentConcerne: ficheAgent,
                  concerneMatricule: ficheMatricule,
                  titreEcart: ficheTitre,
                  texteJuridiqueViole: ficheTexte,
                  articleTexte: ficheArticle,
                  descriptionEcart: ficheDesc,
                  gravite: ficheGravite,
                  mesureCorrectiveRequise: ficheMesure,
                  delaiRegularisationJours: 15,
                  statut: 'TRANSMIS_SG'
                });
                setFichesEcart(ControleConformiteService.getFichesEcart());
                setShowNouvelleFicheModal(false);
                showToast('✓ Fiche d\'écart transmise au Secrétariat Général pour arbitrage !');
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Direction Concernée :</label>
                  <select
                    value={ficheDir}
                    onChange={e => setFicheDir(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="DRH">DRH</option>
                    <option value="DAF">DAF</option>
                    <option value="DEP">DEP</option>
                    <option value="DREN">DREN</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Gravité :</label>
                  <select
                    value={ficheGravite}
                    onChange={e => setFicheGravite(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white font-bold"
                  >
                    <option value="CRITIQUE">Critique</option>
                    <option value="MAJEURE">Majeure</option>
                    <option value="MOYENNE">Moyenne</option>
                    <option value="MINEURE">Mineure</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Intitulé de l'Écart :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Affectation d'office sans avis de la CAP..."
                  value={ficheTitre}
                  onChange={e => setFicheTitre(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Texte Juridique Violé :</label>
                  <input
                    type="text"
                    required
                    value={ficheTexte}
                    onChange={e => setFicheTexte(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Article(s) :</label>
                  <input
                    type="text"
                    required
                    value={ficheArticle}
                    onChange={e => setFicheArticle(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description des Faits :</label>
                <textarea
                  rows={2}
                  required
                  value={ficheDesc}
                  onChange={e => setFicheDesc(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mesure Corrective Requise :</label>
                <input
                  type="text"
                  required
                  placeholder="Régularisation sous quinzaine ou saisine de la commission..."
                  value={ficheMesure}
                  onChange={e => setFicheMesure(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNouvelleFicheModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg cursor-pointer shadow-xs"
                >
                  Transmettre au SG
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
