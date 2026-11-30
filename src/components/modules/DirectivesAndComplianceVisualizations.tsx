/**
 * SIGEA-MEN Niger - Visualisations de Données Administratives (Recharts)
 * 1. Suivi du taux de mise en conformité des structures administratives
 * 2. Suivi de la réactivité des acteurs face aux nouvelles directives ministérielles de Mr Le Ministre de l'Éducation Nationale
 */

import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area, 
  RadarChart, 
  Radar, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis 
} from 'recharts';
import { 
  Activity, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  FileText, 
  Building2, 
  Send, 
  Filter, 
  Download, 
  Eye, 
  Layers, 
  Landmark, 
  Award,
  Zap,
  CheckCheck
} from 'lucide-react';
import { DirectiveMinisterielle, SIGEAUser } from '../../types/sigea';
import { StatutoryComplianceService } from '../../services/statutoryComplianceService';

interface DirectivesAndComplianceVisualizationsProps {
  currentUser: SIGEAUser;
}

export const DirectivesAndComplianceVisualizations: React.FC<DirectivesAndComplianceVisualizationsProps> = ({
  currentUser
}) => {
  const [directives, setDirectives] = useState<DirectiveMinisterielle[]>(
    StatutoryComplianceService.getDirectives()
  );
  const [selectedDirectiveId, setSelectedDirectiveId] = useState<string>(directives[0]?.id || '');
  const [visualisationTab, setVisualisationTab] = useState<'CONFORMITE_STRUCTURES' | 'REACTIVITE_DIRECTIVES'>('CONFORMITE_STRUCTURES');
  const [relanceSentDirectiveId, setRelanceSentDirectiveId] = useState<string | null>(null);

  const selectedDirective = useMemo(() => {
    return directives.find(d => d.id === selectedDirectiveId) || directives[0];
  }, [directives, selectedDirectiveId]);

  // Données de conformité par type de structure administrative
  const structuresConformiteData = [
    { type: 'Cabinet & Présidence', tauxConformite: 100, structuresTotal: 4, structuresConformes: 4, deficit: 0 },
    { type: 'Secrétariat Général', tauxConformite: 100, structuresTotal: 6, structuresConformes: 6, deficit: 0 },
    { type: 'Directions Générales', tauxConformite: 95, structuresTotal: 8, structuresConformes: 7, deficit: 1 },
    { type: 'Directions Techniques', tauxConformite: 91, structuresTotal: 22, structuresConformes: 20, deficit: 2 },
    { type: 'DREN (Régions)', tauxConformite: 96, structuresTotal: 8, structuresConformes: 8, deficit: 0 },
    { type: 'DDEN (Départements)', tauxConformite: 92, structuresTotal: 36, structuresConformes: 33, deficit: 3 },
    { type: 'ICEP (Inspections)', tauxConformite: 88, structuresTotal: 180, structuresConformes: 158, deficit: 22 },
    { type: 'Établissements / Écoles', tauxConformite: 84, structuresTotal: 450, structuresConformes: 378, deficit: 72 }
  ];

  // Données radar multidimensionnel de conformité
  const radarConformiteData = [
    { dimension: 'Statuts RH (Loi 2007-26)', valeur: 94, seuilRequis: 90 },
    { dimension: 'Base Légale Décrets', valeur: 98, seuilRequis: 95 },
    { dimension: 'Zéro Orphelin Hiérarchique', valeur: 100, seuilRequis: 100 },
    { dimension: 'Séparation Ordonnateur/Comptable', valeur: 92, seuilRequis: 90 },
    { dimension: 'Journalisation WORM SHA-256', valeur: 100, seuilRequis: 95 },
    { dimension: 'Couverture 2FA Postes Clés', valeur: 89, seuilRequis: 85 }
  ];

  // Répartition globale des structures
  const pieDistributionData = [
    { name: '100% Conformes Républicaines', value: 546, color: '#047857' },
    { name: 'En cours de régularisation', value: 85, color: '#f59e0b' },
    { name: 'Non-conformités détectées', value: 24, color: '#dc2626' }
  ];

  // Répartition du délai de réponse de la directive sélectionnée
  const repartitionTempsData = selectedDirective ? [
    { plage: '< 24 heures (Priorité)', quantite: selectedDirective.repartitionReponsesTemps.moins24h, fill: '#059669' },
    { plage: '24h à 48h (Régulier)', quantite: selectedDirective.repartitionReponsesTemps.de24ha48h, fill: '#10b981' },
    { plage: '48h à 72h (Vigilance)', quantite: selectedDirective.repartitionReponsesTemps.de48ha72h, fill: '#f59e0b' },
    { plage: '> 72 heures (Retard)', quantite: selectedDirective.repartitionReponsesTemps.plus72h, fill: '#f97316' },
    { plage: 'Sans réponse (Alerte)', quantite: selectedDirective.repartitionReponsesTemps.nonRepondu, fill: '#ef4444' }
  ] : [];

  // Données d'évolution temporelle de réactivité des acteurs sur les 5 dernières semaines
  const timelineReactiviteData = [
    { semaine: 'S-4 (Fin Août)', tauxPriseEnCompte: 76, delaiMoyenH: 38 },
    { semaine: 'S-3 (Début Sept)', tauxPriseEnCompte: 82, delaiMoyenH: 31 },
    { semaine: 'S-2 (Mi-Sept)', tauxPriseEnCompte: 89, delaiMoyenH: 24 },
    { semaine: 'S-1 (22 Sept)', tauxPriseEnCompte: 93, delaiMoyenH: 19 },
    { semaine: 'Semaine Actuelle', tauxPriseEnCompte: 96, delaiMoyenH: 16 }
  ];

  const handleSendRelance = (directiveId: string) => {
    setRelanceSentDirectiveId(directiveId);
    setTimeout(() => {
      setRelanceSentDirectiveId(null);
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Régalien */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-emerald-800 text-white shadow-2xs">
                <Landmark className="w-3.5 h-3.5" />
                MINISTÈRE DE L'ÉDUCATION NATIONALE
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                Visualisations Recharts Homologuées
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">
                Directives de Mr Le Ministre de l&apos;Éducation Nationale
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <TrendingUp className="w-6 h-6 text-emerald-700" />
              Pilotage Statistique : Conformité des Structures & Réactivité aux Directives
            </h2>

            <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
              Tableaux de bord analytiques dynamiques : suivi du taux de mise en conformité statutaire par structure administrative (directions centrales, DREN, DDEN, ICEP, écoles) et mesure chronométrique de la réactivité opérationnelle des acteurs face aux nouvelles directives signées par <strong>Mr Le Ministre de l&apos;Éducation Nationale</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
            <button
              onClick={() => setVisualisationTab('CONFORMITE_STRUCTURES')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                visualisationTab === 'CONFORMITE_STRUCTURES'
                  ? 'bg-white text-emerald-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 inline mr-1.5" />
              Taux Conformité Structures
            </button>

            <button
              onClick={() => setVisualisationTab('REACTIVITE_DIRECTIVES')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                visualisationTab === 'REACTIVITE_DIRECTIVES'
                  ? 'bg-white text-emerald-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className="w-3.5 h-3.5 inline mr-1.5" />
              Réactivité aux Directives ({directives.length})
            </button>
          </div>
        </div>
      </div>

      {/* --- SOUS-VUE 1 : CONFORMITÉ DES STRUCTURES ADMINISTRATIVES --- */}
      {visualisationTab === 'CONFORMITE_STRUCTURES' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Grille de 2 Graphiques Supérieurs */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Graphique 1 : Taux de Conformité par Type de Structure (BarChart) */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-700" />
                    Taux de Mise en Conformité Statutaire par Niveau Administratif
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Proportion d'entités 100% conformes à la Loi 2007-26 et au Décret 2024-042/PRN/MEN
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                  Moyenne : 92.4%
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={structuresConformiteData}
                    margin={{ top: 10, right: 20, left: -10, bottom: 25 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="type" 
                      angle={-20} 
                      textAnchor="end" 
                      interval={0} 
                      tick={{ fontSize: 10, fill: '#475569' }} 
                    />
                    <YAxis 
                      domain={[0, 100]} 
                      tick={{ fontSize: 10, fill: '#475569' }} 
                      unit="%" 
                    />
                    <Tooltip 
                      formatter={(value: any) => [`${value}% de conformité`, 'Taux']} 
                      contentStyle={{ borderRadius: '8px', fontSize: '11px' }}
                    />
                    <Bar 
                      dataKey="tauxConformite" 
                      name="Taux de Conformité (%)" 
                      fill="#047857" 
                      radius={[4, 4, 0, 0]} 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
                <div className="p-2 rounded-lg bg-slate-50">
                  <span className="text-[10px] text-slate-500">Cabinet & SG</span>
                  <div className="font-bold text-emerald-700">100% Conforme</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-50">
                  <span className="text-[10px] text-slate-500">DREN (8 Régions)</span>
                  <div className="font-bold text-emerald-700">96.0% Conforme</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-50">
                  <span className="text-[10px] text-slate-500">DDEN (Départements)</span>
                  <div className="font-bold text-emerald-700">92.0% Conforme</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-50">
                  <span className="text-[10px] text-slate-500">ICEP & Écoles</span>
                  <div className="font-bold text-amber-700">86.0% (En régul.)</div>
                </div>
              </div>
            </div>

            {/* Graphique 2 : Répartition Globale des 655 Structures (PieChart) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-700" />
                  Statut Global des 655 Structures
                </h3>
                <p className="text-[11px] text-slate-500">
                  Contrôle d'intégrité de l'organigramme ministériel
                </p>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieDistributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      innerRadius={42}
                      paddingAngle={3}
                      label={({ percent }) => `${((percent || 0) * 100).toFixed(0)}%`}
                    >
                      {pieDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 text-xs">
                {pieDistributionData.map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                      {d.name}
                    </span>
                    <strong className="font-mono text-slate-900">{d.value} structures</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Graphique 3 : Radar de Conformité Multidimensionnelle */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-700" />
                    Baromètre Multidimensionnel de Conformité Réglementaire
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    6 axes souverains exigés par la Fonction Publique et les PTF (Banque Mondiale)
                  </p>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarConformiteData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 9, fill: '#475569' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                    <Radar 
                      name="Niveau Réalisé (%)" 
                      dataKey="valeur" 
                      stroke="#047857" 
                      fill="#059669" 
                      fillOpacity={0.45} 
                    />
                    <Radar 
                      name="Seuil Exigé (%)" 
                      dataKey="seuilRequis" 
                      stroke="#b45309" 
                      fill="#f59e0b" 
                      fillOpacity={0.15} 
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Synthèse des Progrès & Évolution Temporelle */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-700" />
                  Progression du Taux de Conformité après Réformes 2026
                </h3>
                <p className="text-[11px] text-slate-500">
                  Évolution suite à l&apos;application des décrets sous la direction de Mr Le Ministre de l&apos;Éducation Nationale
                </p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timelineReactiviteData} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="semaine" tick={{ fontSize: 10, fill: '#475569' }} />
                    <YAxis domain={[60, 100]} tick={{ fontSize: 10, fill: '#475569' }} unit="%" />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="tauxPriseEnCompte" 
                      name="Taux Global de Conformité (%)" 
                      stroke="#047857" 
                      strokeWidth={3} 
                      dot={{ r: 5, fill: '#047857' }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- SOUS-VUE 2 : RÉACTIVITÉ DES ACTEURS AUX DIRECTIVES MINISTÉRIELLES --- */}
      {visualisationTab === 'REACTIVITE_DIRECTIVES' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Sélecteur de Directives Récentes Signées */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700" />
                Directives Ministérielles Récentes de Mr Le Ministre de l&apos;Éducation Nationale (2026) :
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                {directives.length} directives actives
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {directives.map((dir) => (
                <button
                  key={dir.id}
                  onClick={() => setSelectedDirectiveId(dir.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    selectedDirectiveId === dir.id
                      ? 'border-2 border-emerald-700 bg-emerald-50/50 shadow-xs'
                      : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-slate-800 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        {dir.reference.split('/')[0]}
                      </span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                        dir.priorite === 'URGENTE' ? 'bg-rose-100 text-rose-900' : 'bg-blue-100 text-blue-900'
                      }`}>
                        {dir.priorite}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 text-xs line-clamp-2">{dir.titre}</div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">Taux réponse :</span>
                    <strong className="text-emerald-800 font-mono font-black">{dir.tauxPriseEnCompte}%</strong>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Fiche Détaillée de la Directive Sélectionnée */}
          {selectedDirective && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded">
                      {selectedDirective.reference}
                    </span>
                    <span className="text-xs text-slate-500">
                      Signée le <strong>{selectedDirective.dateSignature}</strong> · Effet le <strong>{selectedDirective.dateEffet}</strong>
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900">{selectedDirective.titre}</h3>
                  <div className="text-xs text-slate-600">
                    Signataire officiel : <strong className="text-emerald-900">{selectedDirective.signataire}</strong>, {selectedDirective.signataireRole}
                  </div>
                  <p className="text-xs text-slate-600 pt-1 leading-relaxed">{selectedDirective.resume}</p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">Délai Moyen de Réactivité</div>
                    <div className="text-2xl font-black text-emerald-800 font-mono">
                      {selectedDirective.delaiMoyenPriseEnCompteHeures} h
                    </div>
                    <div className="text-[10px] text-slate-500">Délai contractuel légal : {selectedDirective.delaiExecutionJours} jours</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSendRelance(selectedDirective.id)}
                    className="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {relanceSentDirectiveId === selectedDirective.id ? 'Relance Républicaine Émise !' : 'Envoyer Relance aux Retardataires'}
                  </button>
                </div>
              </div>

              {/* Ratios Clés de Prise en Compte */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">Structures Ciblées</span>
                  <div className="text-xl font-black text-slate-900">{selectedDirective.structuresCiblesCount}</div>
                  <div className="text-[10px] text-slate-500">Directions, DREN, DDEN, ICEP</div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] text-emerald-800 font-semibold uppercase">Structures Ayant Répondu</span>
                  <div className="text-xl font-black text-emerald-800">{selectedDirective.structuresAyantReponduCount}</div>
                  <div className="text-[10px] text-emerald-700 font-bold">{selectedDirective.tauxPriseEnCompte}% d'exécution</div>
                </div>

                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                  <span className="text-[10px] text-blue-800 font-semibold uppercase">Réponses en Moins de 24h</span>
                  <div className="text-xl font-black text-blue-800 font-mono">
                    {selectedDirective.repartitionReponsesTemps.moins24h}
                  </div>
                  <div className="text-[10px] text-blue-700">Haute réactivité républicaine</div>
                </div>

                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                  <span className="text-[10px] text-rose-800 font-semibold uppercase">En Attente / Retard</span>
                  <div className="text-xl font-black text-rose-800 font-mono">
                    {selectedDirective.repartitionReponsesTemps.nonRepondu}
                  </div>
                  <div className="text-[10px] text-rose-700">Mises en demeure en cours</div>
                </div>
              </div>

              {/* Graphiques Recharts : Répartition du Délai & Performance Régionale */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                {/* Graphique A : Répartition des Délais d'Exécution */}
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                  <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-emerald-700" />
                    Courbe de Réactivité : Délais de Réception et de Mise en Œuvre
                  </h4>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={repartitionTempsData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="plage" tick={{ fontSize: 9, fill: '#475569' }} />
                        <YAxis tick={{ fontSize: 9, fill: '#475569' }} />
                        <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                        <Bar dataKey="quantite" name="Nombre de structures" radius={[4, 4, 0, 0]}>
                          {repartitionTempsData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Graphique B : Délais Moyens par Région du Niger */}
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                  <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-amber-700" />
                    Délai Moyen de Réactivité par Région (en Heures)
                  </h4>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={selectedDirective.reponsesParRegion} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="region" tick={{ fontSize: 10, fill: '#475569' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#475569' }} unit="h" />
                        <Tooltip formatter={(val) => [`${val} heures`, 'Délai moyen']} contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                        <Bar dataKey="delaiMoyenHeures" name="Délai Moyen (Heures)" fill="#0f766e" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Tableau Détaillé par Région */}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold">
                    <tr>
                      <th className="p-3">Région du Niger</th>
                      <th className="p-3">Structures Ciblées</th>
                      <th className="p-3">Structures Ayant Répondu</th>
                      <th className="p-3">Taux d'Exécution</th>
                      <th className="p-3">Délai Moyen Constaté</th>
                      <th className="p-3">Statut de Conformité</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {selectedDirective.reponsesParRegion.map((reg) => (
                      <tr key={reg.region} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-900">{reg.region}</td>
                        <td className="p-3 font-mono">{reg.total}</td>
                        <td className="p-3 font-mono font-bold text-slate-800">{reg.repondu}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            reg.taux >= 95 ? 'bg-emerald-100 text-emerald-900' : reg.taux >= 85 ? 'bg-blue-100 text-blue-900' : 'bg-amber-100 text-amber-900'
                          }`}>
                            {reg.taux}%
                          </span>
                        </td>
                        <td className="p-3 font-mono">{reg.delaiMoyenHeures} heures</td>
                        <td className="p-3">
                          {reg.taux === 100 ? (
                            <span className="text-emerald-700 font-bold flex items-center gap-1 text-[11px]">
                              <CheckCircle2 className="w-3.5 h-3.5" /> 100% Exécuté
                            </span>
                          ) : (
                            <span className="text-amber-700 font-medium text-[11px]">
                              {reg.total - reg.repondu} en cours
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
