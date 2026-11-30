/**
 * SIGEA-MEN Niger - Module 'Gestion de l'Environnement et Climat Scolaire' (GECS)
 * Suivi des projets de reforestation scolaire ('Une école, un bosquet'),
 * installations solaires photovoltaïques, gestion et valorisation des déchets,
 * et tableau de bord du bilan carbone des infrastructures scolaires par région.
 */

import React, { useState } from 'react';
import {
  Trees,
  Sun,
  Trash2,
  Leaf,
  MapPin,
  TrendingUp,
  Award,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Download,
  Calendar,
  Building2,
  Droplets,
  Zap,
  BarChart3,
  Wrench,
  ShieldCheck,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  ClimatEnvironnementService,
  ProjetReforestationScolaire,
  EquipementSolaireEtablissement,
  GestionDechetsScolaire,
  BilanCarboneRegional,
  AuditEnergetiqueEtablissement,
  MaintenanceSolaireItem
} from '../../../services/climatEnvironnementService';

interface ModuleEnvironnementClimatScolaireProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleEnvironnementClimatScolaire: React.FC<ModuleEnvironnementClimatScolaireProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'REFORESTATION' | 'SOLAIRE' | 'DECHETS' | 'BILAN_CARBONE' | 'AUDIT_ENERGETIQUE'>('BILAN_CARBONE');

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('reforest') || activeSubModule.includes('bosquet') || activeSubModule.includes('arbre')) {
      setActiveTab('REFORESTATION');
    } else if (activeSubModule.includes('audit') || activeSubModule.includes('energie') || activeSubModule.includes('eco')) {
      setActiveTab('AUDIT_ENERGETIQUE');
    } else if (activeSubModule.includes('solaire') || activeSubModule.includes('energie') || activeSubModule.includes('pv')) {
      setActiveTab('SOLAIRE');
    } else if (activeSubModule.includes('dechet') || activeSubModule.includes('tri') || activeSubModule.includes('compost')) {
      setActiveTab('DECHETS');
    } else if (activeSubModule.includes('carbone') || activeSubModule.includes('bilan') || activeSubModule.includes('climat')) {
      setActiveTab('BILAN_CARBONE');
    }
  }, [activeSubModule]);

  // Données
  const [projetsReforest, setProjetsReforest] = useState<ProjetReforestationScolaire[]>(() =>
    ClimatEnvironnementService.getReforestations()
  );
  const [equipementsSolaires, setEquipementsSolaires] = useState<EquipementSolaireEtablissement[]>(() =>
    ClimatEnvironnementService.getEquipementsSolaires()
  );
  const [dechetsList, setDechetsList] = useState<GestionDechetsScolaire[]>(() =>
    ClimatEnvironnementService.getGestionDechets()
  );
  const [bilansCarbone] = useState<BilanCarboneRegional[]>(() =>
    ClimatEnvironnementService.getBilanCarboneRegional()
  );

  const [auditsList, setAuditsList] = useState<AuditEnergetiqueEtablissement[]>(() =>
    ClimatEnvironnementService.getAuditsEnergetiques()
  );
  const [maintenancesList, setMaintenancesList] = useState<MaintenanceSolaireItem[]>(() =>
    ClimatEnvironnementService.getMaintenancesSolaires()
  );

  const [auditViewMode, setAuditViewMode] = useState<'BILANS' | 'MAINTENANCE_SOLAIRE'>('BILANS');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modales
  const [showReforestModal, setShowReforestModal] = useState(false);
  const [showSolaireModal, setShowSolaireModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Formulaire Audit Énergétique
  const [newAudit, setNewAudit] = useState({
    etablissement: '',
    region: 'Niamey',
    commune: '',
    sourceEnergiePrincipale: 'RESEAU_NIGELEC' as const,
    consommationMensuelleKwh: 1500,
    factureMensuelleFcfa: 180000,
    carburantGroupeLitresMois: 0,
    puissanceSouscriteKva: 15,
    equipementsEnergivores: 'Éclairage, ventilateurs, ordinateurs',
    potentielSolaireKwcRecommande: 6.0,
    devisEstimeSolaireFcfa: 5500000,
    reductionEmpreinteCo2TonnesAn: 8.5
  });

  const handleCreateAudit = (e: React.FormEvent) => {
    e.preventDefault();
    const created: AuditEnergetiqueEtablissement = {
      id: `AUD-ENE-${Date.now()}`,
      codeAudit: `AUD-NRG-${newAudit.region.substring(0, 3).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`,
      etablissement: newAudit.etablissement || 'Établissement Audité',
      region: newAudit.region,
      commune: newAudit.commune || 'Centre',
      sourceEnergiePrincipale: newAudit.sourceEnergiePrincipale,
      consommationMensuelleKwh: Number(newAudit.consommationMensuelleKwh),
      factureMensuelleFcfa: Number(newAudit.factureMensuelleFcfa),
      carburantGroupeLitresMois: Number(newAudit.carburantGroupeLitresMois),
      puissanceSouscriteKva: Number(newAudit.puissanceSouscriteKva),
      equipementsEnergivores: newAudit.equipementsEnergivores.split(',').map(s => s.trim()),
      potentielSolaireKwcRecommande: Number(newAudit.potentielSolaireKwcRecommande),
      devisEstimeSolaireFcfa: Number(newAudit.devisEstimeSolaireFcfa),
      reductionEmpreinteCo2TonnesAn: Number(newAudit.reductionEmpreinteCo2TonnesAn),
      statutRecommandation: Number(newAudit.carburantGroupeLitresMois) > 100 || Number(newAudit.factureMensuelleFcfa) > 250000 ? 'URGENT_SOLAIRE' : 'OPTIMISATION_USAGE',
      dateAudit: new Date().toISOString().split('T')[0],
      auditeurNom: `${currentUser.prenom} ${currentUser.nom} (Auditeur Climat MEN)`
    };

    ClimatEnvironnementService.ajouterAuditEnergetique(created);
    setAuditsList(ClimatEnvironnementService.getAuditsEnergetiques());
    setShowAuditModal(false);
    showToast(`Audit énergétique scellé pour ${created.etablissement} !`);
  };

  const handlePlanifierSolaire = (audit: AuditEnergetiqueEtablissement) => {
    showToast(`✓ Installation solaire planifiée pour ${audit.etablissement} (${audit.potentielSolaireKwcRecommande} kWc dimensionnés) !`);
  };

  // Formulaire Nouvelle Intervention de Maintenance Solaire
  const [newMaintenance, setNewMaintenance] = useState({
    etablissement: '',
    region: 'Maradi',
    puissanceInstalleeKwc: 10,
    typeIntervention: 'DEPOUSSIERAGE_PANNEAUX' as const,
    frequence: 'TRIMESTRIELLE' as const,
    technicienAssigne: 'M. Harouna Chaibou',
    structureResponsable: 'Cellule Énergie & Équipements DREN',
    dateProchaineVisite: '2026-04-15',
    priorite: 'ELEVEE' as const,
    observations: 'Nettoyage périodique suite aux dépôts de poussière et contrôle de la charge.'
  });

  const handleCreateMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    const created: MaintenanceSolaireItem = {
      id: `MNT-${Date.now()}`,
      codeMaintenance: `MNT-SOL-${newMaintenance.region.substring(0, 3).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`,
      etablissement: newMaintenance.etablissement || 'Établissement Solaire',
      region: newMaintenance.region,
      puissanceInstalleeKwc: Number(newMaintenance.puissanceInstalleeKwc),
      typeIntervention: newMaintenance.typeIntervention,
      frequence: newMaintenance.frequence,
      technicienAssigne: newMaintenance.technicienAssigne,
      structureResponsable: newMaintenance.structureResponsable,
      dateDerniereVisite: new Date().toISOString().split('T')[0],
      dateProchaineVisite: newMaintenance.dateProchaineVisite,
      statut: 'PLANIFIEE',
      priorite: newMaintenance.priorite,
      observations: newMaintenance.observations,
      tauxRendementApresInterventionPct: 95.0
    };

    ClimatEnvironnementService.ajouterMaintenanceSolaire(created);
    setMaintenancesList(ClimatEnvironnementService.getMaintenancesSolaires());
    setShowMaintenanceModal(false);
    showToast(`Visite de maintenance programmée pour ${created.etablissement} !`);
  };

  const handleEffectuerMaintenance = (id: string) => {
    const updated = ClimatEnvironnementService.marquerMaintenanceEffectuee(
      id,
      'Intervention réalisée avec succès. Contrôle et tests de rendement conformes.',
      97.5
    );
    if (updated) {
      setMaintenancesList(ClimatEnvironnementService.getMaintenancesSolaires());
      showToast(`✓ Intervention de maintenance validée et horodatée pour ${updated.etablissement} (Rendement : 97.5%) !`);
    }
  };

  // Formulaire Reforestation
  const [newReforest, setNewReforest] = useState({
    nomProjet: '',
    etablissement: '',
    region: 'Niamey',
    commune: '',
    essencesPlantees: 'Neem, Acacia, Moringa',
    nombreArbresPlantes: 500,
    nombreArbresSurvie: 450,
    surfaceReboiseeHectares: 1,
    systemeArrosage: 'FORAGE_SOLAIRE' as const,
    partenaireAppui: 'Grande Muraille Verte'
  });

  const handleCreateReforest = (e: React.FormEvent) => {
    e.preventDefault();
    const created: ProjetReforestationScolaire = {
      id: `REF-${Date.now()}`,
      codeProjet: `BOSQ-${Math.floor(Math.random() * 900 + 100)}`,
      nomProjet: newReforest.nomProjet || 'Bosquet Scolaire',
      etablissement: newReforest.etablissement || 'École Primaire Communautaire',
      region: newReforest.region,
      commune: newReforest.commune || 'Centre',
      essencesPlantees: newReforest.essencesPlantees.split(',').map(s => s.trim()),
      nombreArbresPlantes: Number(newReforest.nombreArbresPlantes),
      nombreArbresSurvie: Number(newReforest.nombreArbresSurvie),
      tauxSurviePct: Math.round((Number(newReforest.nombreArbresSurvie) / Number(newReforest.nombreArbresPlantes)) * 1000) / 10,
      surfaceReboiseeHectares: Number(newReforest.surfaceReboiseeHectares),
      systemeArrosage: newReforest.systemeArrosage,
      dateLancement: new Date().toISOString().split('T')[0],
      partenaireAppui: newReforest.partenaireAppui,
      statut: 'EN_COURS'
    };

    ClimatEnvironnementService.ajouterReforestation(created);
    setProjetsReforest(ClimatEnvironnementService.getReforestations());
    setShowReforestModal(false);
    showToast(`Projet '${created.nomProjet}' enregistré avec succès dans le SIGEA !`);
  };

  // Totaux nationaux
  const totalArbresPlantes = projetsReforest.reduce((sum, p) => sum + p.nombreArbresPlantes, 0);
  const totalArbresSurvie = projetsReforest.reduce((sum, p) => sum + p.nombreArbresSurvie, 0);
  const totalPuissanceSolaireKwc = equipementsSolaires.reduce((sum, eq) => sum + eq.puissanceInstalleeKwc, 0);
  const totalCo2EviteTonnes = bilansCarbone.reduce((sum, b) => sum + b.emissionsEviteesSolaireTonnes + b.absorptionCarboneArbresTonnes, 0);

  // Filtrage
  const filteredReforest = projetsReforest.filter(p => {
    const matchReg = selectedRegion === 'TOUTES' || p.region === selectedRegion;
    const matchQ = p.nomProjet.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   p.etablissement.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   p.region.toLowerCase().includes(searchQuery.toLowerCase());
    return matchReg && matchQ;
  });

  const filteredSolaire = equipementsSolaires.filter(eq => {
    const matchReg = selectedRegion === 'TOUTES' || eq.region === selectedRegion;
    const matchQ = eq.etablissement.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   eq.region.toLowerCase().includes(searchQuery.toLowerCase());
    return matchReg && matchQ;
  });

  return (
    <div className="space-y-6 p-4 sm:p-6 bg-slate-50 min-h-screen text-slate-800">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-700 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-fade-in text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bannière d'en-tête */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Transition Écologique & Climat Scolaire
              </span>
              <span className="text-xs text-slate-300">Plan Vert Éducation Niger 2026-2030</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <Trees className="w-8 h-8 text-emerald-400" />
              Direction de l'Environnement et du Climat Scolaire
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Supervision de l'opération nationale <em>« Une école, un bosquet »</em>, déploiement des générateurs photovoltaïques dans les zones sahéliennes, valorisation des déchets par compostage scolaire et suivi en temps réel du bilan carbone des 8 régions.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowReforestModal(true)}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs transition shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nouveau Bosquet Scolaire
            </button>
            <button
              onClick={() => showToast('Synthèse du Bilan Carbone Scolaire générée en format officiel MEN/Ministère Environnement !')}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition border border-white/15 flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Bilan Carbone (PDF)
            </button>
          </div>
        </div>

        {/* 4 Indicateurs Clés Nationaux */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
              <Trees className="w-4 h-4" />
              <span>Arbres Plantés</span>
            </div>
            <div className="text-xl font-black text-white mt-1">
              {totalArbresPlantes.toLocaleString('fr-FR')}
            </div>
            <p className="text-[10px] text-slate-300">Survie globale : {Math.round((totalArbresSurvie / totalArbresPlantes) * 100)}%</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
              <Sun className="w-4 h-4" />
              <span>Puissance Solaire</span>
            </div>
            <div className="text-xl font-black text-white mt-1">
              {totalPuissanceSolaireKwc.toFixed(1)} kWc
            </div>
            <p className="text-[10px] text-slate-300">{equipementsSolaires.length} collèges & lycées équipés</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-teal-300 text-xs font-semibold">
              <Leaf className="w-4 h-4" />
              <span>CO₂ Évité & Séquestré</span>
            </div>
            <div className="text-xl font-black text-white mt-1">
              {totalCo2EviteTonnes.toFixed(1)} t/an
            </div>
            <p className="text-[10px] text-slate-300">Solaire + Bosquets scolaires</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-lime-300 text-xs font-semibold">
              <Award className="w-4 h-4" />
              <span>Potagers & Compost</span>
            </div>
            <div className="text-xl font-black text-white mt-1">
              {dechetsList.reduce((acc, d) => acc + d.quantiteCompostKgMois, 0)} kg/mois
            </div>
            <p className="text-[10px] text-slate-300">Engrais organique pour cantines</p>
          </div>
        </div>
      </div>

      {/* Barre d'onglets */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2">
        <div className="flex flex-wrap items-center gap-2 ">
          <button
            onClick={() => setActiveTab('BILAN_CARBONE')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'BILAN_CARBONE'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Tableau Bilan Carbone Régional ({bilansCarbone.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('REFORESTATION')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'REFORESTATION'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Trees className="w-4 h-4" />
            <span>Reforestation Scolaire ({projetsReforest.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('SOLAIRE')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'SOLAIRE'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>Équipements Solaires Photovoltaïques ({equipementsSolaires.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('AUDIT_ENERGETIQUE')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'AUDIT_ENERGETIQUE'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Audit Énergétique & Éco-responsable ({auditsList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('DECHETS')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'DECHETS'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            <span>Gestion des Déchets & Compostage ({dechetsList.length})</span>
          </button>
        </div>

        {/* Filtres région */}
        <div className="flex items-center gap-2">
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
          >
            <option value="TOUTES">Toutes les régions (8)</option>
            {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ONGLET 1 : BILAN CARBONE RÉGIONAL */}
      {activeTab === 'BILAN_CARBONE' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-emerald-600" />
                  Bilan Carbone Consolidé des Infrastructures Scolaires par Région
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Calcul conforme aux méthodologies GIEC adaptées au Sahel : émissions des groupes électrogènes et bâtiments versus compensations par énergie solaire et reboisement.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-800 border border-emerald-200">
                Indice National de Verdissement : 74/100
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase text-[10px]">
                    <th className="py-3 px-3">Rang</th>
                    <th className="py-3 px-3">Région</th>
                    <th className="py-3 px-3 text-right">Établissements Suivis</th>
                    <th className="py-3 px-3 text-right">Émissions Brutes (tCO₂eq)</th>
                    <th className="py-3 px-3 text-right">Évité Solaire (tCO₂)</th>
                    <th className="py-3 px-3 text-right">Absorption Bosquets (tCO₂)</th>
                    <th className="py-3 px-3 text-right">Solde Net (tCO₂eq)</th>
                    <th className="py-3 px-3 text-center">Indice Verdissement</th>
                    <th className="py-3 px-3 text-center">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bilansCarbone.map((b) => (
                    <tr key={b.region} className="hover:bg-slate-50/80 transition font-medium">
                      <td className="py-3 px-3">
                        <span className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-black text-[10px] ${
                          b.rangNational === 1 ? 'bg-amber-100 text-amber-800' :
                          b.rangNational === 2 ? 'bg-slate-200 text-slate-800' :
                          b.rangNational === 3 ? 'bg-amber-700/20 text-amber-900' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          #{b.rangNational}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-black text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{b.region}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono">{b.nombreEtablissementsSuivis}</td>
                      <td className="py-3 px-3 text-right font-mono text-rose-700">{b.emissionsTotalesTonnesCo2eq} t</td>
                      <td className="py-3 px-3 text-right font-mono text-amber-600 font-bold">-{b.emissionsEviteesSolaireTonnes} t</td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-700 font-bold">-{b.absorptionCarboneArbresTonnes} t</td>
                      <td className="py-3 px-3 text-right font-mono font-black text-slate-900">{b.soldeNetTonnesCo2eq} t</td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-600 h-full rounded-full"
                              style={{ width: `${b.indiceVerdissementScolaire}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-800">{b.indiceVerdissementScolaire}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          b.indiceVerdissementScolaire >= 75 ? 'bg-emerald-100 text-emerald-800' :
                          b.indiceVerdissementScolaire >= 60 ? 'bg-blue-100 text-blue-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {b.indiceVerdissementScolaire >= 75 ? 'ÉCO-AVANCÉ' :
                           b.indiceVerdissementScolaire >= 60 ? 'EN PROGRESSION' : 'PRIORITÉ SOUTIEN'}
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

      {/* ONGLET 2 : REFORESTATION SCOLAIRE */}
      {activeTab === 'REFORESTATION' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher un bosquet ou établissement..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
              />
            </div>
            <button
              onClick={() => setShowReforestModal(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Nouveau Projet Bosquet
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReforest.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 hover:border-emerald-300 transition">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {p.codeProjet}
                    </span>
                    <h4 className="text-sm font-black text-slate-900 mt-1">{p.nomProjet}</h4>
                    <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {p.etablissement} ({p.region})
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                    p.statut === 'REUSSI' ? 'bg-emerald-100 text-emerald-800' :
                    p.statut === 'EN_COURS' ? 'bg-blue-100 text-blue-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {p.statut.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Arbres plantés :</span>
                    <strong className="text-slate-900 font-mono">{p.nombreArbresPlantes}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Arbres survivants :</span>
                    <strong className="text-emerald-700 font-mono">{p.nombreArbresSurvie} ({p.tauxSurviePct}%)</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Surface boisée :</span>
                    <strong className="text-slate-900 font-mono">{p.surfaceReboiseeHectares} ha</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Arrosage :</span>
                    <span className="font-bold text-teal-700 text-[11px] flex items-center gap-1">
                      <Droplets className="w-3 h-3" />
                      {p.systemeArrosage.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-[11px] text-slate-500 font-medium">
                    Essences : <span className="text-slate-800 font-semibold">{p.essencesPlantees.join(', ')}</span>
                  </p>
                  {p.partenaireAppui && (
                    <p className="text-[10px] text-emerald-700 mt-1 font-bold">
                      Partenaire : {p.partenaireAppui}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 3 : SOLAIRE PHOTOVOLTAÏQUE */}
      {activeTab === 'SOLAIRE' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSolaire.map((eq) => (
              <div key={eq.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 hover:border-amber-300 transition">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-black text-slate-900">{eq.etablissement}</h4>
                    <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {eq.region} · Installé le {eq.dateInstallation}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                    eq.etatFonctionnement === 'OPERATIONNEL' ? 'bg-emerald-100 text-emerald-800' :
                    eq.etatFonctionnement === 'MAINTENANCE_REQUISE' ? 'bg-amber-100 text-amber-800' :
                    'bg-rose-100 text-rose-800'
                  }`}>
                    {eq.etatFonctionnement}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Puissance :</span>
                    <strong className="text-amber-600 font-black font-mono">{eq.puissanceInstalleeKwc} kWc ({eq.nombrePanneaux} panneaux)</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Stockage batteries :</span>
                    <strong className="text-slate-800 font-mono">{eq.batteriesStockageKwh} kWh</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Économies carburant :</span>
                    <strong className="text-emerald-700 font-mono">{eq.economieGazFcfaMois.toLocaleString('fr-FR')} FCFA/mois</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Réduction CO₂ :</span>
                    <strong className="text-teal-700 font-mono">{eq.reductionCo2TonnesAn} t/an</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-500 uppercase font-black">Usages alimentés :</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {eq.usagesAlimentes.map(u => (
                      <span key={u} className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                        {u.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 4 : GESTION DES DÉCHETS */}
      {activeTab === 'DECHETS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dechetsList.map((d) => (
              <div key={d.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                <div>
                  <h4 className="text-sm font-black text-slate-900">{d.etablissement}</h4>
                  <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {d.region}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Bacs de tri installés :</span>
                    <strong className="text-slate-900 font-mono">{d.bacsTriInstalles} bacs</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Compost produit :</span>
                    <strong className="text-emerald-700 font-mono">{d.quantiteCompostKgMois} kg/mois</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Potager scolaire alimenté :</span>
                    <strong className={d.potagerScolaireAlimente ? 'text-emerald-700' : 'text-slate-400'}>
                      {d.potagerScolaireAlimente ? '✓ OUI (Légumes cantine)' : 'NON'}
                    </strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-500 uppercase font-black">Tri pratiqué :</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {d.typeTriPratique.map(t => (
                      <span key={t} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                        {t.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 5 : SOUS-MODULE AUDIT ÉNERGÉTIQUE & ÉCO-RESPONSABLE */}
      {activeTab === 'AUDIT_ENERGETIQUE' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-900 border border-amber-200">
                    Efficacité Énergétique Scolaire & Décarbonation
                  </span>
                  <span className="text-xs text-slate-500 font-medium">Bilans Électriques & Maintenance Préventive Solaire</span>
                </div>
                <h3 className="text-base font-black text-slate-900 mt-1 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" />
                  Audit Énergétique, Éco-responsabilité & Maintenance Solaire
                </h3>
                <p className="text-xs text-slate-600 max-w-3xl mt-0.5">
                  Saisie et visualisation de la consommation électrique par établissement scolaire, planification des centrales photovoltaïques, suivi des indicateurs de réduction de l'empreinte carbone et planning opérationnel de maintenance (nettoyage sable Harmattan, batteries gel/lithium et onduleurs MPPT).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {auditViewMode === 'BILANS' ? (
                  <button
                    type="button"
                    onClick={() => setShowAuditModal(true)}
                    className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer self-start sm:self-auto shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Nouvel Audit Électrique
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowMaintenanceModal(true)}
                    className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer self-start sm:self-auto shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Programmer Maintenance Solaire
                  </button>
                )}
              </div>
            </div>

            {/* Sélecteur de sous-vue : Bilans Électriques vs Planning Maintenance Solaire */}
            <div className="flex flex-wrap items-center gap-2 py-1.5 gap-y-1 border-t border-slate-100 ">
              <button
                type="button"
                onClick={() => setAuditViewMode('BILANS')}
                className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-2 ${
                  auditViewMode === 'BILANS'
                    ? 'bg-amber-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Bilans de Consommation & Décarbonation ({auditsList.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setAuditViewMode('MAINTENANCE_SOLAIRE')}
                className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-2 ${
                  auditViewMode === 'MAINTENANCE_SOLAIRE'
                    ? 'bg-emerald-800 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Planning de Maintenance Solaire Photovoltaïque ({maintenancesList.length})</span>
              </button>
            </div>
          </div>

          {/* VUE 1 : BILANS DE CONSOMMATION ÉLECTRIQUE */}
          {auditViewMode === 'BILANS' && (
            <div className="space-y-4">
              {/* 4 Chiffres Clés de l'Audit */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <span className="text-[10px] text-slate-500 uppercase font-black block">Factures Réseau Mensuelles</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {auditsList.reduce((acc, a) => acc + a.factureMensuelleFcfa, 0).toLocaleString('fr-FR')} FCFA
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Dépenses NIGELEC évitables</p>
                </div>

                <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200">
                  <span className="text-[10px] text-rose-700 uppercase font-black block">Carburant Groupes Diesel</span>
                  <span className="text-lg font-black text-rose-800 font-mono">
                    {auditsList.reduce((acc, a) => acc + a.carburantGroupeLitresMois, 0)} L / mois
                  </span>
                  <p className="text-[10px] text-rose-600 mt-0.5">Émissions polluantes directes</p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
                  <span className="text-[10px] text-amber-800 uppercase font-black block">Puissance Solaire Requise</span>
                  <span className="text-lg font-black text-amber-900 font-mono">
                    {auditsList.reduce((acc, a) => acc + a.potentielSolaireKwcRecommande, 0).toFixed(1)} kWc
                  </span>
                  <p className="text-[10px] text-amber-700 mt-0.5">Planification prioritaire</p>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                  <span className="text-[10px] text-emerald-800 uppercase font-black block">Réduction CO₂ Estimée</span>
                  <span className="text-lg font-black text-emerald-900 font-mono">
                    {auditsList.reduce((acc, a) => acc + a.reductionEmpreinteCo2TonnesAn, 0).toFixed(1)} t / an
                  </span>
                  <p className="text-[10px] text-emerald-700 mt-0.5">Gain climatique net</p>
                </div>
              </div>

              {/* Grille des Établissements Audités */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {auditsList.map((a) => (
                  <div
                    key={a.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 hover:border-amber-300 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          {a.codeAudit}
                        </span>
                        <h4 className="text-sm font-black text-slate-900 mt-1">{a.etablissement}</h4>
                        <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {a.commune} ({a.region})
                        </span>
                      </div>

                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                        a.statutRecommandation === 'URGENT_SOLAIRE' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                        a.statutRecommandation === 'OPTIMISATION_USAGE' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                        'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }`}>
                        {a.statutRecommandation.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Source d'énergie actuelle :</span>
                        <strong className="text-slate-900">{a.sourceEnergiePrincipale.replace(/_/g, ' ')}</strong>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Consommation mensuelle :</span>
                        <strong className="text-slate-900 font-mono">{a.consommationMensuelleKwh} kWh / mois</strong>
                      </div>
                      {a.factureMensuelleFcfa > 0 && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Facture NIGELEC :</span>
                          <strong className="text-rose-700 font-mono font-bold">{a.factureMensuelleFcfa.toLocaleString('fr-FR')} FCFA / mois</strong>
                        </div>
                      )}
                      {a.carburantGroupeLitresMois > 0 && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Gasoil groupe électrogène :</span>
                          <strong className="text-amber-700 font-mono font-bold">{a.carburantGroupeLitresMois} L / mois</strong>
                        </div>
                      )}
                    </div>

                    {/* Planification Solaire Dédiée */}
                    <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-900 flex items-center gap-1">
                          <Sun className="w-3.5 h-3.5 text-amber-600" />
                          Planification Solaire :
                        </span>
                        <span className="font-black text-amber-800 font-mono">{a.potentielSolaireKwcRecommande} kWc requis</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        <span>Devis estimatif :</span>
                        <strong className="font-mono text-slate-800">{a.devisEstimeSolaireFcfa.toLocaleString('fr-FR')} FCFA</strong>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        <span>Réduction empreinte CO₂ :</span>
                        <strong className="font-mono text-emerald-700">-{a.reductionEmpreinteCo2TonnesAn} tCO₂ / an</strong>
                      </div>
                    </div>

                    <div className="pt-1 text-[11px] text-slate-500">
                      <span className="font-bold block text-[10px] text-slate-400 uppercase">Équipements énergivores :</span>
                      <p className="text-slate-700 mt-0.5 truncate">{a.equipementsEnergivores.join(', ')}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">Audité le {a.dateAudit}</span>
                      <button
                        type="button"
                        onClick={() => handlePlanifierSolaire(a)}
                        className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] transition cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Planifier Solaire</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VUE 2 : PLANNING OPÉRATIONNEL DE MAINTENANCE SOLAIRE */}
          {auditViewMode === 'MAINTENANCE_SOLAIRE' && (
            <div className="space-y-4">
              {/* 4 Indicateurs de Maintenance */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <span className="text-[10px] text-slate-500 uppercase font-black block">Installations Suivies</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {maintenancesList.length} Établissements
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Parc photovoltaïque scolaire</p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
                  <span className="text-[10px] text-amber-800 uppercase font-black block">Dépoussiérage Harmattan</span>
                  <span className="text-lg font-black text-amber-900 font-mono">
                    {maintenancesList.filter(m => m.typeIntervention === 'DEPOUSSIERAGE_PANNEAUX').length} Visites
                  </span>
                  <p className="text-[10px] text-amber-700 mt-0.5">Lutte contre les pertes sahéliennes</p>
                </div>

                <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200">
                  <span className="text-[10px] text-rose-800 uppercase font-black block">Visites en Retard / Urgentes</span>
                  <span className="text-lg font-black text-rose-900 font-mono">
                    {maintenancesList.filter(m => m.statut === 'EN_RETARD' || m.priorite === 'CRITIQUE').length} Alertes
                  </span>
                  <p className="text-[10px] text-rose-700 mt-0.5">Intervention rapide requise</p>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                  <span className="text-[10px] text-emerald-800 uppercase font-black block">Rendement Moyen Post-Visite</span>
                  <span className="text-lg font-black text-emerald-900 font-mono">
                    {(maintenancesList.reduce((acc, m) => acc + (m.tauxRendementApresInterventionPct || 90), 0) / (maintenancesList.length || 1)).toFixed(1)}%
                  </span>
                  <p className="text-[10px] text-emerald-700 mt-0.5">Efficacité de capture énergétique</p>
                </div>
              </div>

              {/* Liste des Interventions de Maintenance Programmées */}
              <div className="space-y-3">
                {maintenancesList.map((m) => (
                  <div
                    key={m.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3 hover:border-emerald-300 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-black text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                          {m.codeMaintenance}
                        </span>
                        <h4 className="text-sm font-black text-slate-900">
                          {m.etablissement}
                        </h4>
                        <span className="text-xs text-slate-500 font-semibold">
                          ({m.region} · {m.puissanceInstalleeKwc} kWc)
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          m.priorite === 'CRITIQUE' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                          m.priorite === 'ELEVEE' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          Priorité : {m.priorite}
                        </span>

                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          m.statut === 'EFFECTUEE' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                          m.statut === 'EN_RETARD' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                          m.statut === 'EN_COURS' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                          'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}>
                          {m.statut.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Type d'intervention :</span>
                        <strong className="text-slate-800 mt-0.5 block">{m.typeIntervention.replace(/_/g, ' ')}</strong>
                        <span className="text-[11px] text-slate-500">Fréquence : {m.frequence}</span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Technicien / Équipe :</span>
                        <strong className="text-slate-800 mt-0.5 block">{m.technicienAssigne}</strong>
                        <span className="text-[11px] text-slate-500">{m.structureResponsable}</span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Planning des Visites :</span>
                        <div className="text-[11px] text-slate-700 mt-0.5">
                          Dernière : <strong>{m.dateDerniereVisite}</strong>
                        </div>
                        <div className="text-[11px] text-emerald-700 font-black">
                          Prochaine échéance : <strong>{m.dateProchaineVisite}</strong>
                        </div>
                      </div>
                    </div>

                    {m.observations && (
                      <p className="text-xs text-slate-600 bg-slate-50/60 p-2.5 rounded-xl border border-slate-100 italic">
                        Constat & Observations : {m.observations}
                        {m.tauxRendementApresInterventionPct && (
                          <strong className="text-emerald-700 not-italic block mt-1">
                            Rendement mesuré post-intervention : {m.tauxRendementApresInterventionPct}%
                          </strong>
                        )}
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                      {m.statut !== 'EFFECTUEE' && (
                        <button
                          type="button"
                          onClick={() => handleEffectuerMaintenance(m.id)}
                          className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-black transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Valider Visite Effectuée</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL CRÉATION DE BOSQUET SCOLAIRE */}
      {showReforestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Trees className="w-5 h-5 text-emerald-600" />
                Déclaration d'un Nouveau Bosquet Scolaire
              </h3>
              <button
                onClick={() => setShowReforestModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReforest} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nom du Bosquet / Projet</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Bosquet Vert de l'Espoir"
                  value={newReforest.nomProjet}
                  onChange={(e) => setNewReforest({ ...newReforest, nomProjet: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Établissement Bénéficiaire</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: CEG 2 Tahoua"
                    value={newReforest.etablissement}
                    onChange={(e) => setNewReforest({ ...newReforest, etablissement: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région</label>
                  <select
                    value={newReforest.region}
                    onChange={(e) => setNewReforest({ ...newReforest, region: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Arbres Plantés</label>
                  <input
                    type="number"
                    min="10"
                    value={newReforest.nombreArbresPlantes}
                    onChange={(e) => setNewReforest({ ...newReforest, nombreArbresPlantes: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Arbres Survivants</label>
                  <input
                    type="number"
                    min="0"
                    value={newReforest.nombreArbresSurvie}
                    onChange={(e) => setNewReforest({ ...newReforest, nombreArbresSurvie: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Surface (Hectares)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={newReforest.surfaceReboiseeHectares}
                    onChange={(e) => setNewReforest({ ...newReforest, surfaceReboiseeHectares: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Essences d'Arbres</label>
                <input
                  type="text"
                  placeholder="Neem, Acacia, Moringa, Manguier..."
                  value={newReforest.essencesPlantees}
                  onChange={(e) => setNewReforest({ ...newReforest, essencesPlantees: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Système d'Arrosage</label>
                  <select
                    value={newReforest.systemeArrosage}
                    onChange={(e) => setNewReforest({ ...newReforest, systemeArrosage: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="FORAGE_SOLAIRE">Forage Solaire</option>
                    <option value="PUITS_MANUEL">Puits Traditionnel</option>
                    <option value="EAUX_PLUVIALES_RECUP">Récupération Eaux Pluviales</option>
                    <option value="RESEAU_SEEN">Réseau SEEN</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Partenaire d'Appui</label>
                  <input
                    type="text"
                    placeholder="ex: Grande Muraille Verte"
                    value={newReforest.partenaireAppui}
                    onChange={(e) => setNewReforest({ ...newReforest, partenaireAppui: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowReforestModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black cursor-pointer shadow-sm"
                >
                  Valider et Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PROGRAMMATION MAINTENANCE SOLAIRE */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-emerald-700" />
                Programmer une Intervention de Maintenance Solaire
              </h3>
              <button
                type="button"
                onClick={() => setShowMaintenanceModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMaintenance} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Établissement Bénéficiaire</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: CES Torodi"
                    value={newMaintenance.etablissement}
                    onChange={(e) => setNewMaintenance({ ...newMaintenance, etablissement: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région</label>
                  <select
                    value={newMaintenance.region}
                    onChange={(e) => setNewMaintenance({ ...newMaintenance, region: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {['Niamey', 'Tillabéri', 'Dosso', 'Tahoua', 'Maradi', 'Zinder', 'Diffa', 'Agadez'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Puissance Installée (kWc)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newMaintenance.puissanceInstalleeKwc}
                    onChange={(e) => setNewMaintenance({ ...newMaintenance, puissanceInstalleeKwc: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Type d'Intervention</label>
                  <select
                    value={newMaintenance.typeIntervention}
                    onChange={(e) => setNewMaintenance({ ...newMaintenance, typeIntervention: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="DEPOUSSIERAGE_PANNEAUX">Dépoussiérage & Lavage Panneaux (Sable Harmattan)</option>
                    <option value="CONTROLE_BATTERIES">Contrôle & Équilibrage Batteries Gel/Lithium</option>
                    <option value="INSPECTION_ONDULEUR_MPPT">Inspection Onduleur Hybride & Régulateur MPPT</option>
                    <option value="VERIFICATION_CABLAGE_TERRE">Contrôle Câblage & Mise à la Terre (Parafoudre)</option>
                    <option value="MAINTENANCE_PREVENTIVE_COMPLETE">Maintenance Préventive Complète Trimestrielle</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fréquence Programmée</label>
                  <select
                    value={newMaintenance.frequence}
                    onChange={(e) => setNewMaintenance({ ...newMaintenance, frequence: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="MENSUELLE">Mensuelle</option>
                    <option value="TRIMESTRIELLE">Trimestrielle</option>
                    <option value="SEMESTRIELLE">Semestrielle</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Priorité</label>
                  <select
                    value={newMaintenance.priorite}
                    onChange={(e) => setNewMaintenance({ ...newMaintenance, priorite: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="NORMALE">Normale</option>
                    <option value="ELEVEE">Élevée</option>
                    <option value="CRITIQUE">Critique (Défaut onduleur / coupure)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Technicien / Expert Assigné</label>
                  <input
                    type="text"
                    required
                    value={newMaintenance.technicienAssigne}
                    onChange={(e) => setNewMaintenance({ ...newMaintenance, technicienAssigne: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prochaine Date d'Intervention</label>
                  <input
                    type="date"
                    required
                    value={newMaintenance.dateProchaineVisite}
                    onChange={(e) => setNewMaintenance({ ...newMaintenance, dateProchaineVisite: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Structure Responsable</label>
                <input
                  type="text"
                  required
                  value={newMaintenance.structureResponsable}
                  onChange={(e) => setNewMaintenance({ ...newMaintenance, structureResponsable: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Instructions & Observations</label>
                <textarea
                  rows={2}
                  value={newMaintenance.observations}
                  onChange={(e) => setNewMaintenance({ ...newMaintenance, observations: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowMaintenanceModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black cursor-pointer shadow-sm"
                >
                  Enregistrer et Planifier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
