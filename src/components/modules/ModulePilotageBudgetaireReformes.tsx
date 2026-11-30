/**
 * SIGEA-MEN Niger - Composant de Pilotage Budgétaire des Réformes Administratives
 * Corrélation entre décisions organisationnelles, restructurations RH et lignes LOLF (Prog 021, 022, 023).
 */

import React, { useState, useMemo } from 'react';
import { 
  DollarSign, 
  TrendingDown, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  Building2, 
  Users, 
  Download, 
  PlusCircle, 
  X, 
  PieChart as PieIcon, 
  Layers, 
  Landmark, 
  Sparkles,
  ArrowRight,
  Calculator,
  ShieldCheck,
  Check
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  LigneBudgetaireLOLF, 
  ImpactBudgetaireReforme, 
  BudgetaryPilotingService 
} from '../../services/budgetaryPilotingService';
import { SIGEAUser } from '../../types/sigea';

interface ModulePilotageBudgetaireReformesProps {
  currentUser: SIGEAUser;
}

export const ModulePilotageBudgetaireReformes: React.FC<ModulePilotageBudgetaireReformesProps> = ({
  currentUser
}) => {
  const [lignes, setLignes] = useState<LigneBudgetaireLOLF[]>(BudgetaryPilotingService.getLignesBudgetaires());
  const [impacts, setImpacts] = useState<ImpactBudgetaireReforme[]>(BudgetaryPilotingService.getImpactsReformes());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterProgramme, setFilterProgramme] = useState<string>('TOUS');

  // Formulaire d'impact budgétaire
  const [titre, setTitre] = useState('');
  const [typeReforme, setTypeReforme] = useState<ImpactBudgetaireReforme['typeReforme']>('REDISTRIBUTION_POSTES');
  const [structuresConcernees, setStructuresConcernees] = useState('');
  const [ligneBudgetaire, setLigneBudgetaire] = useState(lignes[0]?.codeLigne || '');
  const [effectif, setEffectif] = useState(10);
  const [incidenceAnnuelle, setIncidenceAnnuelle] = useState(12000000);
  const [economies, setEconomies] = useState(15000000);
  const [statutFinancement, setStatutFinancement] = useState<ImpactBudgetaireReforme['statutFinancement']>('COUVERT_PAR_LOLF');
  const [partenaire, setPartenaire] = useState('Budget National (LOLF 2026)');

  const synthese = useMemo(() => BudgetaryPilotingService.getSyntheseBudgetaire(), [lignes, impacts]);

  const filteredImpacts = useMemo(() => {
    if (filterProgramme === 'TOUS') return impacts;
    return impacts.filter(i => i.programmeLOLF.includes(filterProgramme));
  }, [impacts, filterProgramme]);

  // Données graphiques LOLF
  const budgetChartData = lignes.map(l => ({
    nomCourt: l.codeLigne.split('-')[1] ? `Prog. ${l.codeLigne.split('-')[1]}` : l.codeLigne,
    dotationMilliards: Number((l.dotationAnnuelleFCFA / 1000000000).toFixed(1)),
    engagesMilliards: Number((l.creditsEngagesFCFA / 1000000000).toFixed(1)),
    disponiblesMilliards: Number((l.creditsDisponiblesFCFA / 1000000000).toFixed(1)),
    tauxExecution: l.tauxExecutionPourcent
  }));

  const pieSoldeData = [
    { name: 'Économies Réalisées (FCFA)', value: synthese.totalEconomiesIdentifieesFCFA, color: '#059669' },
    { name: 'Incidences Financières Brutes (FCFA)', value: synthese.totalIncidenceFinanciereFCFA, color: '#b45309' }
  ];

  const handleCreateImpact = async (e: React.FormEvent) => {
    e.preventDefault();
    const ligneSelected = lignes.find(l => l.codeLigne === ligneBudgetaire);

    await BudgetaryPilotingService.ajouterImpactReforme({
      reformeTitre: titre.trim(),
      typeReforme,
      structuresConcernees: structuresConcernees.split(',').map(s => s.trim()).filter(Boolean),
      ligneBudgetaireImpactee: ligneBudgetaire,
      programmeLOLF: ligneSelected ? ligneSelected.libelleProgramme : 'Programme LOLF',
      effectifPostesImpactes: Number(effectif),
      variationMasseSalarialeMensuelleFCFA: Math.round(Number(incidenceAnnuelle) / 12),
      incidenceFinanciereAnnuelleFCFA: Number(incidenceAnnuelle),
      economiesIdentifieesAnnuelleFCFA: Number(economies),
      soldeNetBudgetaireFCFA: Number(incidenceAnnuelle) - Number(economies),
      statutFinancement,
      partenaireFinancierAppui: partenaire.trim()
    }, currentUser);

    setImpacts(BudgetaryPilotingService.getImpactsReformes());
    setIsModalOpen(false);
    setTitre('');
  };

  return (
    <div className="space-y-6">
      {/* Header Institutionnel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-amber-800 text-white shadow-2xs">
                <DollarSign className="w-3.5 h-3.5" />
                PILOTAGE BUDGÉTAIRE LOLF (2026)
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                Loi Organique N° 2012-09 & LF 2026
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">
                Corrélation RH / Crédits
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <Calculator className="w-6 h-6 text-amber-700" />
              Pilotage Budgétaire des Réformes & Corrélation des Restructurations RH
            </h2>

            <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
              Assurez la soutenabilité financière des réformes ministérielles impulsées par <strong>Mr Le Ministre de l&apos;Éducation Nationale</strong> : chaque déplacement de structure, reclassement d'enseignants ou création d'échelon est immédiatement corrélé aux programmes <strong>021 (Fondamental)</strong>, <strong>022 (Secondaire)</strong> et <strong>023 (Pilotage)</strong> de la Loi de Finances pour garantir l'absence de dépassement de crédits.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all hover:scale-102 shrink-0"
          >
            <PlusCircle className="w-4 h-4 text-amber-300" />
            Évaluer l'Impact d'une Réforme RH
          </button>
        </div>

        {/* Synthèse Chiffrée */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Dotation Globale MEN 2026</span>
            <div className="text-xl font-black text-slate-900 font-mono">
              {(synthese.totalDotationFCFA / 1000000000).toFixed(1)} Mds FCFA
            </div>
            <div className="text-[10px] text-slate-500">Taux engagement : {synthese.tauxMoyenExecution}%</div>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[10px] text-blue-900 font-semibold uppercase">Crédits Disponibles</span>
            <div className="text-xl font-black text-blue-900 font-mono">
              {(synthese.totalDisponibleFCFA / 1000000000).toFixed(1)} Mds FCFA
            </div>
            <div className="text-[10px] text-blue-700">Marge de manœuvre active</div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[10px] text-emerald-900 font-semibold uppercase">Économies Identifiées</span>
            <div className="text-xl font-black text-emerald-900 font-mono">
              +{(synthese.totalEconomiesIdentifieesFCFA / 1000000).toFixed(1)} M FCFA
            </div>
            <div className="text-[10px] text-emerald-700 font-medium">Postes fantômes éradiqués</div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[10px] text-amber-900 font-semibold uppercase">Postes RH Restructurés</span>
            <div className="text-xl font-black text-amber-900 font-mono">
              {synthese.totalPostesImpactes} agents
            </div>
            <div className="text-[10px] text-amber-700">Gouvernance territoriale</div>
          </div>
        </div>
      </div>

      {/* Visualisations Recharts LOLF */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Graphique 1 : Engagements LOLF par Programme */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Landmark className="w-4 h-4 text-amber-700" />
                Exécution Budgétaire LOLF par Programme (Milliards FCFA)
              </h3>
              <p className="text-[11px] text-slate-500">
                Comparatif des crédits engagés vs disponibles au 29 septembre 2026
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetChartData} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="nomCourt" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 10, fill: '#475569' }} unit=" Mds" />
                <Tooltip formatter={(val: any) => [`${val} Milliards FCFA`, 'Montant']} contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="engagesMilliards" name="Crédits Engagés" fill="#b45309" radius={[4, 4, 0, 0]} />
                <Bar dataKey="disponiblesMilliards" name="Crédits Disponibles" fill="#047857" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graphique 2 : Ratio Économies vs Incidences */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-700" />
              Équilibre Financier des Réformes
            </h3>
            <p className="text-[11px] text-slate-500">
              Rapport entre économies nettes et coûts de titularisation
            </p>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieSoldeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={65}
                  innerRadius={35}
                  paddingAngle={3}
                >
                  {pieSoldeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: any) => [`${(v / 1000000).toFixed(1)} M FCFA`, 'Montant']} contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-600 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Économies générées :
              </span>
              <strong className="text-emerald-800 font-mono">+{(synthese.totalEconomiesIdentifieesFCFA / 1000000).toFixed(1)} M FCFA</strong>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-600 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-700" /> Incidences brutes :
              </span>
              <strong className="text-amber-800 font-mono">-{(synthese.totalIncidenceFinanciereFCFA / 1000000).toFixed(1)} M FCFA</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Registre des Décisions de Restructuration et Impact Budgétaire */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Registre des Arbitrages Budgétaires des Réformes RH
            </h3>
            <p className="text-xs text-slate-500">
              Corrélation directe entre actes de nomination/restructuration et lignes budgétaires
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterProgramme}
              onChange={(e) => setFilterProgramme(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
            >
              <option value="TOUS">Tous les Programmes LOLF</option>
              <option value="021">Prog. 021 - Fondamental</option>
              <option value="022">Prog. 022 - Secondaire</option>
              <option value="023">Prog. 023 - Pilotage & SI</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filteredImpacts.map((imp) => (
            <div key={imp.id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/50 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {imp.id}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                      {imp.ligneBudgetaireImpactee}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      imp.statutFinancement === 'COUVERT_PAR_LOLF' 
                        ? 'bg-emerald-100 text-emerald-900' 
                        : imp.statutFinancement === 'FINANCEMENT_PTF_ACQUIS'
                          ? 'bg-purple-100 text-purple-900'
                          : 'bg-rose-100 text-rose-900'
                    }`}>
                      {imp.statutFinancement}
                    </span>
                  </div>

                  <h4 className="font-black text-slate-900 text-sm">{imp.reformeTitre}</h4>
                  <div className="text-xs text-slate-600">
                    Structures rattachées : <strong>{imp.structuresConcernees.join(', ')}</strong> · Postes : <strong>{imp.effectifPostesImpactes} agents</strong>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-500 uppercase">Solde Net Annuel</span>
                  <div className={`text-base font-black font-mono ${imp.soldeNetBudgetaireFCFA <= 0 ? 'text-emerald-700' : 'text-amber-800'}`}>
                    {imp.soldeNetBudgetaireFCFA <= 0 ? `+${Math.abs(imp.soldeNetBudgetaireFCFA).toLocaleString()} FCFA (Économie)` : `-${imp.soldeNetBudgetaireFCFA.toLocaleString()} FCFA (Coût)`}
                  </div>
                  <div className="text-[10px] text-slate-400">Validé par : {imp.validePar}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-xs">
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400">Incidence Financière Brute :</span>
                  <div className="font-mono font-bold text-slate-800">{(imp.incidenceFinanciereAnnuelleFCFA / 1000000).toFixed(1)} M FCFA / an</div>
                </div>
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400">Économies Directes :</span>
                  <div className="font-mono font-bold text-emerald-700">+{(imp.economiesIdentifieesAnnuelleFCFA / 1000000).toFixed(1)} M FCFA / an</div>
                </div>
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400">Partenaire / Source :</span>
                  <div className="font-bold text-indigo-900 truncate">{imp.partenaireFinancierAppui}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Ajout Évaluation d'Impact */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Calculator className="w-5 h-5 text-amber-700" />
                <h3 className="font-black text-slate-900 text-sm">
                  Nouvelle Corrélation Budgétaire de Réforme RH
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateImpact} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Intitulé officiel de la réforme :</label>
                <input
                  type="text"
                  required
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  placeholder="Ex: Titularisation des contractuels ou création de direction..."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Type de réforme :</label>
                  <select
                    value={typeReforme}
                    onChange={(e) => setTypeReforme(e.target.value as any)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="REDISTRIBUTION_POSTES">Redistribution de postes</option>
                    <option value="REGULARISATION_GRADES">Régularisation de grades</option>
                    <option value="RESTRUCTURATION_DIRECTION">Restructuration de direction</option>
                    <option value="CREATION_CORPS">Création de corps</option>
                    <option value="DEPLOIEMENT_TERRITORIAL">Déploiement territorial</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Ligne budgétaire LOLF :</label>
                  <select
                    value={ligneBudgetaire}
                    onChange={(e) => setLigneBudgetaire(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                  >
                    {lignes.map((l) => (
                      <option key={l.codeLigne} value={l.codeLigne}>
                        {l.codeLigne} ({l.programme.replace(/_/g, ' ')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Structures concernées (séparées par virgules) :</label>
                <input
                  type="text"
                  required
                  value={structuresConcernees}
                  onChange={(e) => setStructuresConcernees(e.target.value)}
                  placeholder="Ex: DREN Niamey, DRH, ICEP 1"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Effectif postes :</label>
                  <input
                    type="number"
                    required
                    value={effectif}
                    onChange={(e) => setEffectif(Number(e.target.value))}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Coût Annuel (FCFA) :</label>
                  <input
                    type="number"
                    required
                    value={incidenceAnnuelle}
                    onChange={(e) => setIncidenceAnnuelle(Number(e.target.value))}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Économies (FCFA) :</label>
                  <input
                    type="number"
                    required
                    value={economies}
                    onChange={(e) => setEconomies(Number(e.target.value))}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Statut financement :</label>
                  <select
                    value={statutFinancement}
                    onChange={(e) => setStatutFinancement(e.target.value as any)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="COUVERT_PAR_LOLF">Couvert par dotation LOLF</option>
                    <option value="FINANCEMENT_PTF_ACQUIS">Financement PTF acquis</option>
                    <option value="ARBITRAGE_MINISTERE_FINANCES">Arbitrage Min. Finances</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Bailleur / Source :</label>
                  <input
                    type="text"
                    value={partenaire}
                    onChange={(e) => setPartenaire(e.target.value)}
                    placeholder="Ex: Banque Mondiale, Budget État"
                    className="w-full text-xs p-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-bold shadow-xs"
                >
                  Enregistrer et Valider l'Impact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
