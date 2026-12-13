import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  BarChart3,
  Calendar,
  Layers,
  FileCheck2,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Plus,
  ArrowRight,
  ShieldCheck,
  Building2,
  DollarSign,
  Users,
  Award,
  Sparkles,
  AlertTriangle,
  ChevronRight,
  Send,
  Save,
  CheckSquare,
  Lock,
  Download,
  Printer,
  Compass
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  DEPDataService,
  StatistiqueAnnuelleNiveau,
  ProjetEducatifDEP,
  IndicateurPerformanceDEP,
  FicheSaisieSectorielleDEP
} from '../../../services/depDataService';
import { DirectionCode, CentralDataRegistryService } from '../../../services/centralDataRegistryService';
import {
  InstitutionalHeaderBanner,
  InstitutionalTrackingHeader,
  INSTITUTIONAL_BUTTON_STYLES
} from '../../common/InstitutionalHeaderBanner';

interface ModuleDEPCompletProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleDEPComplet: React.FC<ModuleDEPCompletProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<
    'STATISTIQUES' | 'PROJETS_EDUCATIFS' | 'INDICATEURS_PERFORMANCE' | 'SAISIE_SECTORIELLE' | 'TABLEAU_BORD'
  >('STATISTIQUES');

  // Sous-module synchronisation
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('stats') || activeSubModule.includes('annuelles')) setActiveTab('STATISTIQUES');
    else if (activeSubModule.includes('projets') || activeSubModule.includes('prog')) setActiveTab('PROJETS_EDUCATIFS');
    else if (activeSubModule.includes('indicateurs') || activeSubModule.includes('kpi') || activeSubModule.includes('performance')) setActiveTab('INDICATEURS_PERFORMANCE');
    else if (activeSubModule.includes('saisie') || activeSubModule.includes('sectorielle')) setActiveTab('SAISIE_SECTORIELLE');
    else if (activeSubModule.includes('tdb') || activeSubModule.includes('dashboard')) setActiveTab('TABLEAU_BORD');
  }, [activeSubModule]);

  // Données DEP
  const [stats, setStats] = useState(() => DEPDataService.getStatistiquesAnnuelles());
  const [projets, setProjets] = useState(() => DEPDataService.getProjetsEducatifs());
  const [kpis, setKpis] = useState(() => DEPDataService.getIndicateursPerformance());
  const [fichesSectorielles, setFichesSectorielles] = useState(() => DEPDataService.getFichesSaisiesSectorielles());

  // Direction sélectionnée pour la saisie sectorielle
  const [selectedDirectionSaisie, setSelectedDirectionSaisie] = useState<DirectionCode>('DGEPP');

  // État d'édition d'une saisie sectorielle
  const [valeursSaisieEdition, setValeursSaisieEdition] = useState<Record<string, string | number>>({});
  const [commentaireSaisieEdition, setCommentaireSaisieEdition] = useState('');

  // Modale mise à jour projet
  const [selectedProjetUpdate, setSelectedProjetUpdate] = useState<ProjetEducatifDEP | null>(null);
  const [projetAvancementInput, setProjetAvancementInput] = useState<number>(0);
  const [projetStatutInput, setProjetStatutInput] = useState<ProjetEducatifDEP['statutAvancement']>('EN_EXECUTION');
  const [projetDecaissementInput, setProjetDecaissementInput] = useState<number>(0);

  // Modale mise à jour KPI
  const [selectedKPIUpdate, setSelectedKPIUpdate] = useState<IndicateurPerformanceDEP | null>(null);
  const [kpiValeurInput, setKpiValeurInput] = useState<number>(0);
  const [kpiAnalyseInput, setKpiAnalyseInput] = useState<string>('');

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Synchronisation avec les modifications internes
  useEffect(() => {
    const unsub = DEPDataService.subscribe(() => {
      setStats(DEPDataService.getStatistiquesAnnuelles());
      setProjets(DEPDataService.getProjetsEducatifs());
      setKpis(DEPDataService.getIndicateursPerformance());
      setFichesSectorielles(DEPDataService.getFichesSaisiesSectorielles());
    });
    return unsub;
  }, []);

  // Synchroniser les valeurs d'édition lorsque la direction change
  useEffect(() => {
    const fiche = fichesSectorielles[selectedDirectionSaisie];
    if (fiche) {
      setValeursSaisieEdition(fiche.donneesSectorielles || {});
      setCommentaireSaisieEdition(fiche.commentairesDirection || '');
    }
  }, [selectedDirectionSaisie, fichesSectorielles]);

  // Sauvegarder la saisie sectorielle
  const handleSaveSaisieSectorielle = (e: React.FormEvent) => {
    e.preventDefault();
    DEPDataService.sauvegarderSaisieSectorielle(
      selectedDirectionSaisie,
      valeursSaisieEdition,
      commentaireSaisieEdition,
      `${currentUser.prenom} ${currentUser.nom}`
    );
    showToast(`✓ Formulaire sectoriel ${selectedDirectionSaisie} validé et répercuté dans le Registre Central !`);
  };

  // Mettre à jour projet
  const handleConfirmProjetUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjetUpdate) return;
    DEPDataService.mettreAJourProjet(
      selectedProjetUpdate.id,
      projetAvancementInput,
      projetStatutInput,
      projetDecaissementInput,
      `${currentUser.prenom} ${currentUser.nom}`
    );
    setSelectedProjetUpdate(null);
    showToast(`✓ Projet éducatif ${selectedProjetUpdate.codeProjet} mis à jour avec succès !`);
  };

  // Mettre à jour KPI
  const handleConfirmKPIUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKPIUpdate) return;
    DEPDataService.mettreAJourIndicateur(
      selectedKPIUpdate.id,
      kpiValeurInput,
      `${currentUser.prenom} ${currentUser.nom}`,
      kpiAnalyseInput
    );
    setSelectedKPIUpdate(null);
    showToast(`✓ Indicateur de performance ${selectedKPIUpdate.codeIndicateur} mis à jour !`);
  };

  // Calculs synthétiques
  const totalElevesTousNiveaux = useMemo(() => {
    return stats.reduce((acc, s) => acc + s.effectifTotal, 0);
  }, [stats]);

  const totalFillesTousNiveaux = useMemo(() => {
    return stats.reduce((acc, s) => acc + s.effectifFilles, 0);
  }, [stats]);

  const totalBudgetProjets = useMemo(() => {
    return projets.reduce((acc, p) => acc + p.budgetGlobalFCFA, 0);
  }, [projets]);

  const totalDecaisseProjets = useMemo(() => {
    return projets.reduce((acc, p) => acc + p.decaissementsCumulesFCFA, 0);
  }, [projets]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-950 dark:text-white text-xs font-semibold flex items-center justify-between shadow-md border border-emerald-200 dark:border-slate-700 animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-emerald-700 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white px-2 py-1 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* En-tête officiel DEP */}
      <InstitutionalHeaderBanner
        icon={TrendingUp}
        headingAs="h1"
        kickerSegments={[
          'Direction Centrale Pilote · Décret 2021-349 Art. 8',
          'Statistiques Nationales & ODD 4'
        ]}
        kickerHighlight="Consolidation Rapport Annuel 360"
        title="Direction des Études et de la Planification (DEP)"
        description="Centralisation statistique des 21 850 établissements du Niger, programmation pluriannuelle des projets éducatifs (PSEF & partenaires), pilotage des indicateurs de performance et formulaires de saisie dédiés."
        actions={
          <>
            <button
              type="button"
              onClick={() => setActiveTab('SAISIE_SECTORIELLE')}
              className={INSTITUTIONAL_BUTTON_STYLES.heroHighlight}
            >
              <FileCheck2 className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Saisie Dédiée par Direction</span>
            </button>
            <button
              type="button"
              onClick={() => {
                CentralDataRegistryService.regenererRapportAnnuelDepuisSaisies();
                showToast('✓ Données DEP réinjectées dans les 10 chapitres du Rapport Annuel 360 !');
              }}
              className={INSTITUTIONAL_BUTTON_STYLES.heroSecondary}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
              <span>Régénérer Rapport 360</span>
            </button>
          </>
        }
      />

      {/* Barre de navigation des sous-modules DEP */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab('STATISTIQUES')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'STATISTIQUES'
              ? 'bg-[#064E3B] text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>1. Statistiques Annuelles ({stats.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('PROJETS_EDUCATIFS')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'PROJETS_EDUCATIFS'
              ? 'bg-[#064E3B] text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>2. Projets Éducatifs ({projets.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('INDICATEURS_PERFORMANCE')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'INDICATEURS_PERFORMANCE'
              ? 'bg-[#064E3B] text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>3. Indicateurs ODD 4 ({kpis.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('SAISIE_SECTORIELLE')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'SAISIE_SECTORIELLE'
              ? 'bg-[#064E3B] text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          <span>4. Saisies Directions (9 Dir.)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('TABLEAU_BORD')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'TABLEAU_BORD'
              ? 'bg-[#064E3B] text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>5. Tableau de Bord National DEP</span>
        </button>
      </div>

      {/* ONGLET 1 : STATISTIQUES ANNUELLES & SCOLARISATION */}
      {activeTab === 'STATISTIQUES' && (
        <div className="space-y-6">
          {/* Cartes d'indicateurs synthétiques */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Effectif Global Tous Cycles</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 block mt-1 font-mono">
                {totalElevesTousNiveaux.toLocaleString()}
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                Dont {totalFillesTousNiveaux.toLocaleString()} filles ({((totalFillesTousNiveaux / totalElevesTousNiveaux) * 100).toFixed(1)}%)
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">TBS Primaire National</span>
              <span className="text-xl sm:text-2xl font-black text-blue-700 block mt-1 font-mono">
                76.8%
              </span>
              <span className="text-[10px] text-blue-600 font-bold block mt-1">
                Cible PSEF 2026 : 80.0% (+1.7 pt vs 2024)
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Établissements Homologués</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-700 block mt-1 font-mono">
                21 850
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                Cartographiés dans les 256 Communes
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Indice de Parité F/G</span>
              <span className="text-xl sm:text-2xl font-black text-purple-700 block mt-1 font-mono">
                0.91
              </span>
              <span className="text-[10px] text-purple-600 font-bold block mt-1">
                Parité atteinte au Préscolaire (1.08)
              </span>
            </div>
          </div>

          {/* Tableau détaillé des cycles d'enseignement */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 shadow-xs p-5 space-y-4">
            <InstitutionalTrackingHeader
              variant="subtle"
              icon={BarChart3}
              kickerSegments={['Annuaire Statistique DEP', '115 Circonscriptions ICEP']}
              kickerHighlight="Certifié Conforme DEP"
              title="Tableau Statistique Annuel Récapitulatif par Niveau d'Enseignement (2025-2026)"
              description="Agrégation nationale issue des fiches d'enquête scolaires certifiées par les 115 inspections ICEP."
            />

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-3 px-4">Cycle & Niveau</th>
                    <th className="py-3 px-4 text-right">Effectif Total</th>
                    <th className="py-3 px-4 text-right">Filles (%)</th>
                    <th className="py-3 px-4 text-right">Établissements</th>
                    <th className="py-3 px-4 text-right">TBS (%)</th>
                    <th className="py-3 px-4 text-right">Achèvement</th>
                    <th className="py-3 px-4 text-right">Ratio É/M</th>
                    <th className="py-3 px-4 text-right">Ratio É/S</th>
                    <th className="py-3 px-4">Statut Légal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {s.niveauEnseignement.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                        {s.effectifTotal.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        <span className="font-bold text-purple-700">{s.pourcentageFilles}%</span>{' '}
                        <span className="text-[10px] text-slate-400">({s.effectifFilles.toLocaleString()})</span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {s.nombreEtablissements.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-blue-700">
                        {s.tauxBrutScolarisation}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-emerald-700">
                        {s.tauxAchevement}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        1 / {s.ratioElevesParMaitre}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {s.ratioElevesParSalle}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {s.statutValidation}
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

      {/* ONGLET 2 : PROGRAMMATION DES PROJETS ÉDUCATIFS */}
      {activeTab === 'PROJETS_EDUCATIFS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Budget Total Projets PSEF</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 block mt-1 font-mono">
                {(totalBudgetProjets / 1000000000).toFixed(1)} Md FCFA
              </span>
              <span className="text-[10px] text-slate-500 font-bold block mt-1">{projets.length} Projets Actifs en Portefeuille</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Décaissements Cumulés</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-700 block mt-1 font-mono">
                {(totalDecaisseProjets / 1000000000).toFixed(1)} Md FCFA
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                Taux moyen de décaissement : {((totalDecaisseProjets / totalBudgetProjets) * 100).toFixed(1)}%
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Avancement Physique Global</span>
              <span className="text-xl sm:text-2xl font-black text-blue-700 block mt-1 font-mono">
                {(projets.reduce((acc, p) => acc + p.pourcentageRealisationPhysique, 0) / projets.length).toFixed(1)}%
              </span>
              <span className="text-[10px] text-blue-600 font-bold block mt-1">Performance Conforme aux Revues Conjointes</span>
            </div>
          </div>

          {/* Liste des projets éducatifs */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 shadow-xs p-5 space-y-4">
            <InstitutionalTrackingHeader
              variant="subtle"
              icon={Calendar}
              kickerSegments={['Programmation Pluriannuelle', 'PSEF 2023-2027']}
              kickerHighlight={`${projets.length} Projets`}
              title="Portefeuille des Projets Éducatifs Sectoriels (Programmation PSEF)"
              description="Suivi conjoint avec les Partenaires Techniques et Financiers (Banque Mondiale, AFD, UNICEF, GPE, PAM)."
            />

            <div className="space-y-4">
              {projets.map(prj => (
                <div
                  key={prj.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 transition-all space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 font-mono">
                          {prj.codeProjet}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">
                          Pilote : {prj.directionPilote}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800">
                          {prj.statutAvancement.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-black text-slate-900">
                        {prj.intituleProjet}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 max-w-3xl">
                        <strong>Objectif PSEF :</strong> {prj.objectifStrategiquePSEF}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        <strong>Partenaires :</strong> {prj.partenairesFinanciers.join(', ')}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-slate-900 block font-mono">
                        {(prj.budgetGlobalFCFA / 1000000000).toFixed(1)} Md FCFA
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        Décaissé : <strong>{(prj.decaissementsCumulesFCFA / 1000000000).toFixed(1)} Md FCFA</strong> ({prj.tauxDecaissement}%)
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        Période : {prj.dateDemarrage} à {prj.dateCloturePrevue}
                      </span>
                    </div>
                  </div>

                  {/* Barres d'avancement physique et financier */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 mb-1">
                        <span>Réalisation Physique</span>
                        <span className="text-emerald-700 font-mono">{prj.pourcentageRealisationPhysique}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-600 h-full"
                          style={{ width: `${prj.pourcentageRealisationPhysique}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 mb-1">
                        <span>Consommation Budgétaire (Taux Décaissement)</span>
                        <span className="text-blue-700 font-mono">{prj.tauxDecaissement}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-600 h-full"
                          style={{ width: `${Math.min(prj.tauxDecaissement, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Pied de carte avec action */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs flex-wrap gap-2">
                    <span className="text-[11px] text-slate-500">
                      Responsable : <strong>{prj.responsableProjetNom}</strong> · Dernière revue : {prj.derniereRevueDate}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProjetUpdate(prj);
                        setProjetAvancementInput(prj.pourcentageRealisationPhysique);
                        setProjetStatutInput(prj.statutAvancement);
                        setProjetDecaissementInput(prj.decaissementsCumulesFCFA);
                      }}
                      className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}
                    >
                      Actualiser Avancement &amp; Décaissements
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : GESTION DES INDICATEURS DE PERFORMANCE */}
      {activeTab === 'INDICATEURS_PERFORMANCE' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 shadow-xs p-5 space-y-4">
            <InstitutionalTrackingHeader
              variant="subtle"
              icon={TrendingUp}
              kickerSegments={['Norme UNESCO-ISU', 'Cibles Ministérielles 2026']}
              kickerHighlight={`${kpis.length} KPIs`}
              title="Indicateurs Clés de Performance (KPIs Nationaux & ODD 4)"
              description="Suivi des cibles ministérielles 2026, comparaison pluriannuelle et alertes méthodologiques."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kpis.map(kpi => (
                <div
                  key={kpi.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-amber-300 transition-all space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-900">{kpi.codeIndicateur}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {kpi.directionRattachement}
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-slate-900">
                      {kpi.nomIndicateur}
                    </h4>

                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {kpi.definitionMethodologique}
                    </p>

                    <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl text-center text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">2022</span>
                        <span className="font-bold text-slate-700">{kpi.valeurReference2022} {kpi.uniteMesure}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">Actuel</span>
                        <span className="font-black text-blue-700">{kpi.valeurActuelle} {kpi.uniteMesure}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-emerald-600 block font-bold">Cible 2026</span>
                        <span className="font-black text-emerald-700">{kpi.valeurCible2026} {kpi.uniteMesure}</span>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-600 italic bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                      {kpi.observationsAnalyse}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-700">
                      Atteinte Cible : {kpi.cibleAtteintePourcentage}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedKPIUpdate(kpi);
                        setKpiValeurInput(kpi.valeurActuelle);
                        setKpiAnalyseInput(kpi.observationsAnalyse);
                      }}
                      className={INSTITUTIONAL_BUTTON_STYLES.surfaceSecondary}
                    >
                      Ajuster KPI
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 4 : FORMULAIRES DE SAISIE DÉDIÉS AUX DIRECTIONS SECTORIELLES */}
      {activeTab === 'SAISIE_SECTORIELLE' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 shadow-xs p-5 space-y-4">
            <InstitutionalTrackingHeader
              variant="subtle"
              icon={FileCheck2}
              kickerSegments={['Guichet Sectoriel DEP', 'Synchronisation Registre Central']}
              kickerHighlight="9 Directions"
              title="Guichet de Saisie Sectorielle Dédié à Chaque Direction du Ministère"
              description="Chaque directeur sectoriel (ou son point focal) renseigne ses indicateurs légaux. La validation répercute automatiquement les données dans le Registre Central du SIGEA."
            />

            {/* Sélecteur de direction sectorielle */}
            <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-slate-100 dark:border-slate-800">
              {(Object.keys(fichesSectorielles) as DirectionCode[]).map(dirCode => {
                const fiche = fichesSectorielles[dirCode];
                const isSelected = selectedDirectionSaisie === dirCode;
                return (
                  <button
                    key={dirCode}
                    type="button"
                    onClick={() => setSelectedDirectionSaisie(dirCode)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 border ${
                      isSelected
                        ? 'bg-[#064E3B] text-white border-[#064E3B] shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
                    }`}
                  >
                    <span>{dirCode}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {fiche ? `${fiche.nombreChampsRenseignes}/${fiche.nombreChampsTotal}` : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Formulaire de la direction active */}
            {(() => {
              const ficheActive = fichesSectorielles[selectedDirectionSaisie];
              if (!ficheActive) return null;

              return (
                <form onSubmit={handleSaveSaisieSectorielle} className="space-y-6">
                  {/* Bannière de la direction */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                        DIRECTION SECTORIELLE : {ficheActive.directionCode}
                      </span>
                      <h4 className="text-sm font-black text-slate-900 mt-1">
                        {ficheActive.directionNom}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Directeur en titre : <strong>{ficheActive.directeurNom}</strong> · Dernière transmission : {ficheActive.dateDerniereSaisie} (par {ficheActive.saisiPar})
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        {ficheActive.statutTransmission}
                      </span>
                    </div>
                  </div>

                  {/* Champs de saisie dynamiques de la direction */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(ficheActive.donneesSectorielles).map(([champKey, champValeur]) => {
                      const champLibelle = champKey
                        .replace(/([A-Z])/g, ' $1')
                        .replace(/^./, str => str.toUpperCase());

                      return (
                        <div key={champKey} className="p-4 rounded-xl border border-slate-200 bg-white space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 block">
                            {champLibelle}
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              step="any"
                              value={valeursSaisieEdition[champKey] ?? champValeur}
                              onChange={e => {
                                setValeursSaisieEdition({
                                  ...valeursSaisieEdition,
                                  [champKey]: parseFloat(e.target.value) || 0
                                });
                              }}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-black text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                          </div>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            Champ unique : DEP-{selectedDirectionSaisie}-{champKey.toUpperCase()}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Zone de commentaire & observations */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Commentaires Officiels & Justifications Méthodologiques ({selectedDirectionSaisie})
                    </label>
                    <textarea
                      rows={3}
                      value={commentaireSaisieEdition}
                      onChange={e => setCommentaireSaisieEdition(e.target.value)}
                      placeholder="Indiquez les sources, réserves ou faits marquants de cette mise à jour sectorielle..."
                      className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  {/* Boutons d'action */}
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Valider & Transmettre à la DEP / Registre Central</span>
                    </button>
                  </div>
                </form>
              );
            })()}
          </div>
        </div>
      )}

      {/* ONGLET 5 : TABLEAU DE BORD SYNTHÈSE */}
      {activeTab === 'TABLEAU_BORD' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-6">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-600" />
                Matrice Nationale d'Évaluation des Performances Sectorielles (DEP)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Vue consolidée pour le Secrétaire Général et le Cabinet du Ministre.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Conformité des Données Sectorielles
                </h4>
                <p className="text-xs text-slate-600">
                  9 directions sur 9 ont transmis leurs indicateurs obligatoires pour le cycle 2025-2026.
                </p>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full w-full" />
                </div>
                <span className="text-[10px] text-emerald-700 font-bold block">Taux de Rentrée : 100%</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  Projets Éducatifs en Calendrier
                </h4>
                <p className="text-xs text-slate-600">
                  4 projets sur 5 sont en exécution normale ; 1 projet en revue à mi-parcours (AFD/DFIC).
                </p>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[80%]" />
                </div>
                <span className="text-[10px] text-blue-700 font-bold block">Conformité Calendrier : 80%</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  Régénération du Rapport 360
                </h4>
                <p className="text-xs text-slate-600">
                  Les 10 chapitres du rapport annuel 360 sont synchronisés et scellés avec empreinte WORM.
                </p>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-purple-600 h-full w-full" />
                </div>
                <span className="text-[10px] text-purple-700 font-bold block">Intégrité Cryptographique : 100%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALE MISE À JOUR PROJET ÉDUCATIF */}
      {selectedProjetUpdate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 bg-emerald-600 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Actualisation du Projet : {selectedProjetUpdate.codeProjet}
              </h3>
              <button
                onClick={() => setSelectedProjetUpdate(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmProjetUpdate} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Pourcentage de Réalisation Physique (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={projetAvancementInput}
                  onChange={e => setProjetAvancementInput(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-black focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Statut d'Avancement
                </label>
                <select
                  value={projetStatutInput}
                  onChange={e => setProjetStatutInput(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="PLANIFIE">Planifié</option>
                  <option value="EN_EXECUTION">En Exécution</option>
                  <option value="EN_REVUE_A_MI_PARCOURS">En Revue à Mi-Parcours</option>
                  <option value="CLOTURE">Clôturé</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Décaissements Cumulés (FCFA)
                </label>
                <input
                  type="number"
                  value={projetDecaissementInput}
                  onChange={e => setProjetDecaissementInput(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Budget total : {selectedProjetUpdate.budgetGlobalFCFA.toLocaleString()} FCFA
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedProjetUpdate(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Sauvegarder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODALE MISE À JOUR INDICATEUR KPI */}
      {selectedKPIUpdate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 bg-amber-600 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Actualisation du KPI : {selectedKPIUpdate.codeIndicateur}
              </h3>
              <button
                onClick={() => setSelectedKPIUpdate(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmKPIUpdate} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nouvelle Valeur ({selectedKPIUpdate.uniteMesure})
                </label>
                <input
                  type="number"
                  step="any"
                  value={kpiValeurInput}
                  onChange={e => setKpiValeurInput(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-black focus:ring-2 focus:ring-amber-500 outline-none"
                  required
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Cible MEN 2026 : {selectedKPIUpdate.valeurCible2026} {selectedKPIUpdate.uniteMesure}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Analyse & Justification Méthodologique
                </label>
                <textarea
                  rows={3}
                  value={kpiAnalyseInput}
                  onChange={e => setKpiAnalyseInput(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedKPIUpdate(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                >
                  Sauvegarder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
