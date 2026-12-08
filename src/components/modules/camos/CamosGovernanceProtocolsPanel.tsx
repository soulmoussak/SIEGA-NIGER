/**
 * Salle de Gouvernance PSEF/FCSE, Simulateur d'Arbitrage N+1 & Protocoles Interministériels CAMOS
 * Intègre :
 *  1. Les 4 Organes Statutaires de Gouvernance (COPIL, CTNC, RSC Annuelle, Conférences Budgétaires)
 *  2. Le Simulateur Interactif d'Arbitrage Budgétaire Régional N+1 (Équité/Besoins vs Performance Absorption)
 *  3. La Salle d'Échanges & Signature des Protocoles Interministériels (MFPTE–MFIN–MEN, DIES–ANFICT, ESU, STEM)
 */

import React, { useMemo, useState } from 'react';
import {
  Landmark,
  Sliders,
  Handshake,
  CheckCircle2,
  Plus,
  Send,
  FileDown,
  ShieldCheck,
  Calendar,
  Scale
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import {
  CamosGovernanceEnrichmentService,
  CamosInterministerialProtocol,
  GOVERNANCE_ORGANS
} from '../../../services/camosGovernanceEnrichmentService';
import { CamosPrimatureService } from '../../../services/camosPrimatureService';
import { MessagerieStorageService } from '../../../services/messagerieStorageService';

interface CamosGovernanceProtocolsPanelProps {
  currentUser: SIGEAUser;
  protocols: CamosInterministerialProtocol[];
  onProtocolsChange: (next: CamosInterministerialProtocol[]) => void;
  onNotify: (msg: string) => void;
}

const SIGNATORY_OPTIONS = [
  'CAMOS Primature',
  'MEN (SG / DRH / DIES)',
  'MFPTE (DGFP / Solde)',
  'MFIN (DGB / DGTCP)',
  'MESRI/T (UNN / Écoles)',
  'MJCAS (Jeunesse / CPJ)',
  'MASPFPE & MSP',
  'ANFICT / Communes',
  'Pool PTF (Agent Partenaire UNICEF)'
];

export const CamosGovernanceProtocolsPanel: React.FC<CamosGovernanceProtocolsPanelProps> = ({
  currentUser,
  protocols,
  onProtocolsChange,
  onNotify
}) => {
  // 1. Paramètres Simulateur d'Arbitrage Budgétaire N+1
  const [poidsBesoins, setPoidsBesoins] = useState(60);
  const [budgetGlobalMds, setBudgetGlobalMds] = useState(118);

  const poidsPerformance = 100 - poidsBesoins;

  const arbitrageRows = useMemo(
    () =>
      CamosGovernanceEnrichmentService.simulateRegionalArbitrageN1(
        poidsBesoins,
        poidsPerformance,
        budgetGlobalMds
      ),
    [poidsBesoins, poidsPerformance, budgetGlobalMds]
  );

  // 2. État Formulaire Nouveau Protocole Interministériel
  const [showNewProtoForm, setShowNewProtoForm] = useState(false);
  const [newProto, setNewProto] = useState({
    titre: '',
    ministeresText: 'MEN, MFIN, MFPTE, ANFICT',
    objectifOperationnel: '',
    echeance: '2027-03-31',
    engagementInitial: ''
  });
  const [selectedSignatoryByProto, setSelectedSignatoryByProto] = useState<Record<string, string>>({});

  const handleCreateProtocol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProto.titre.trim() || !newProto.objectifOperationnel.trim()) return;
    const mins = newProto.ministeresText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const updated = CamosGovernanceEnrichmentService.createProtocol(
      {
        titre: newProto.titre.trim(),
        ministeresImpliques: mins,
        objectifOperationnel: newProto.objectifOperationnel.trim(),
        echeance: newProto.echeance,
        engagementInitial: newProto.engagementInitial.trim()
      },
      currentUser
    );
    onProtocolsChange(updated);
    setShowNewProtoForm(false);
    setNewProto({
      titre: '',
      ministeresText: 'MEN, MFIN, MFPTE, ANFICT',
      objectifOperationnel: '',
      echeance: '2027-03-31',
      engagementInitial: ''
    });
    onNotify('Nouveau protocole interministériel ouvert à la signature dans la Salle d’Échanges CAMOS.');
  };

  const handleSignProtocol = (proto: CamosInterministerialProtocol) => {
    const signatory = selectedSignatoryByProto[proto.id] || 'MEN (SG / DRH / DIES)';
    const updated = CamosGovernanceEnrichmentService.signOrAdvanceProtocol(
      proto.id,
      signatory,
      currentUser
    );
    onProtocolsChange(updated);
    onNotify(`Visa interministériel « ${signatory} » enregistré sur ${proto.reference}.`);
  };

  const handleNotifyMessagerie = (proto: CamosInterministerialProtocol) => {
    const now = new Date();
    const rand = Math.floor(1000 + Math.random() * 9000);
    MessagerieStorageService.addMessage({
      id: `MSG-CAMOS-PROT-${now.getTime()}-${rand}`,
      referenceOfficielle: `${proto.reference}/MSG-${rand}`,
      expediteurId: currentUser.id || 'PRIMATURE-CAMOS',
      expediteurNom: `${currentUser.nom} (Cellule CAMOS)`,
      expediteurRole: currentUser.role,
      expediteurNiveau: currentUser.niveau || 1,
      expediteurStructure: 'Primature · Cellule CAMOS',
      destinataires: [
        {
          role: 'ROLE_SG',
          niveau: 2,
          nomStructure: proto.ministeresImpliques.join(' / '),
          estLu: false
        }
      ],
      priorite: 'URGENT',
      categorie: 'NOTE_SERVICE',
      objet: `Protocole Interministériel ${proto.reference} — ${proto.titre}`,
      corps: `La Primature (CAMOS) transmet pour suivi et visa le protocole interministériel « ${proto.titre} ».\nObjectif : ${proto.objectifOperationnel}\nMinistères impliqués : ${proto.ministeresImpliques.join(', ')}\nSignataires validés : ${proto.signatairesValides.join(', ')}\nÉchéance : ${proto.echeance}.`,
      baseLegale: 'Arrêté Primature CAMOS · Coordination PSEF/FCSE',
      piecesJointes: [],
      dateEnvoi: now.toISOString(),
      estConfidentiel: false,
      estAccuseReceptionExige: true,
      accusesReception: [],
      statutTransmission: 'TRANSMIS',
      deadlineIso: proto.echeance,
      actionLink: {
        label: 'Ouvrir Salle des Protocoles CAMOS',
        moduleId: 'CAMOS_PRIMATURE',
        subModuleId: 'camos_gouvernance_echanges',
        entityId: proto.id
      }
    });
    onNotify(`Bordereau d'échange transmis à la Messagerie Officielle SIGEA (${proto.ministeresImpliques.join(', ')}).`);
  };

  return (
    <div className="space-y-5">
      {/* SECTION 1 : CADRE INSTITUTIONNEL & 4 ORGANES STATUTAIRES DE GOUVERNANCE */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Landmark className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Cadre Institutionnel &amp; 4 Organes de Gouvernance PSEF / FCSE</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Architecture juridique complète issue de l&apos;Arrêté du 5 juillet 2017 (opérationnalisé en 2019) et de la Lettre d&apos;Entente Commune État–PTF.
            </p>
          </div>
          <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
            Rattachement : Cabinet du Premier Ministre (Primature)
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {GOVERNANCE_ORGANS.map((org) => (
            <div
              key={org.id}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {org.sigle} · {org.frequence}
                  </div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">{org.nom}</h3>
                </div>
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 shrink-0 tabular-nums flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{org.prochaineSession}</span>
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">{org.mandatPrincipal}</p>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5 pt-1 border-t border-slate-200/80 dark:border-slate-700/80">
                <div><strong>Base juridique :</strong> {org.baseJuridique}</div>
                <div><strong>Présidence :</strong> {org.presidence}</div>
                <div><strong>Membres clés :</strong> {org.membresCles.join(' · ')}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2 : SIMULATEUR INTERACTIF D'ARBITRAGE BUDGÉTAIRE RÉGIONAL N+1 */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Simulateur d&apos;Arbitrage Budgétaire N+1 (Équité Besoins vs Performance Absorption)</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Outil de préparation des Conférences Budgétaires CAMOS–DGB–8 DREN : ajustez la pondération entre vulnérabilité territoriale (paillotes, PDI, STR) et prime à l&apos;absorption FCSE.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              CamosPrimatureService.exportCamosOfficialPdf(
                currentUser,
                `Note d'Arbitrage Budgétaire Régional N+1 (${poidsBesoins}% Besoins / ${poidsPerformance}% Perf. · ${budgetGlobalMds} Mds)`
              )
            }
            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Éditer Note d&apos;Arbitrage PDF</span>
          </button>
        </div>

        {/* Sliders de pondération */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
              <span>Clé Équité / Besoins vs Performance Absorption</span>
              <span className="text-emerald-700 dark:text-emerald-400">
                {poidsBesoins}% Besoins · {poidsPerformance}% Performance
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={90}
              step={5}
              value={poidsBesoins}
              onChange={(e) => setPoidsBesoins(Number(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
              <span>Priorité Performance Absorption</span>
              <span>Équilibré (50/50)</span>
              <span>Priorité Besoins Paillotes &amp; PDI</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
              <span>Enveloppe Décentralisée Régionale Cible N+1</span>
              <span className="text-amber-700 dark:text-amber-400">{budgetGlobalMds} Mds FCFA</span>
            </div>
            <input
              type="range"
              min={80}
              max={150}
              step={2}
              value={budgetGlobalMds}
              onChange={(e) => setBudgetGlobalMds(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
              <span>80 Mds</span>
              <span>Plancher actuel ~98,1 Mds</span>
              <span>150 Mds</span>
            </div>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={arbitrageRows} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" />
              <XAxis dataKey="regionNom" tick={{ fontSize: 11, fontWeight: 600 }} />
              <YAxis tick={{ fontSize: 11 }} unit=" Mds" />
              <Tooltip
                formatter={(val: any, name: any) => [
                  `${Number(val).toFixed(1)} Mds FCFA`,
                  name === 'dotationActuelleMds' ? 'Dotation N (Actuelle)' : 'Proposition Arbitrage N+1'
                ]}
              />
              <Legend
                formatter={(val) =>
                  val === 'dotationActuelleMds' ? 'Dotation Actuelle N' : 'Enveloppe Proposée N+1'
                }
              />
              <Bar dataKey="dotationActuelleMds" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={28} />
              <Bar dataKey="enveloppeProposeeN1Mds" fill="#0d8738" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-bold">DREN / URSE</th>
                <th className="py-2 pr-3 font-bold">Score Besoin</th>
                <th className="py-2 pr-3 font-bold">Absorption N</th>
                <th className="py-2 pr-3 font-bold">Dotation N</th>
                <th className="py-2 pr-3 font-bold">Proposée N+1</th>
                <th className="py-2 pr-3 font-bold">Variation</th>
                <th className="py-2 font-bold">Motif d&apos;Arbitrage CAMOS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {arbitrageRows.map((r) => (
                <tr key={r.regionCode} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-2 pr-3 font-bold text-slate-900 dark:text-white">{r.regionNom}</td>
                  <td className="py-2 pr-3 tabular-nums text-slate-700 dark:text-slate-300">
                    {r.scoreBesoinPct} / 100
                  </td>
                  <td className="py-2 pr-3 tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                    {r.tauxAbsorptionPct}%
                  </td>
                  <td className="py-2 pr-3 tabular-nums text-slate-600 dark:text-slate-400">
                    {r.dotationActuelleMds.toFixed(1)} Mds
                  </td>
                  <td className="py-2 pr-3 tabular-nums font-black text-emerald-700 dark:text-emerald-400">
                    {r.enveloppeProposeeN1Mds.toFixed(1)} Mds
                  </td>
                  <td
                    className={`py-2 pr-3 tabular-nums font-bold ${
                      r.ajustementPct >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {r.ajustementPct >= 0 ? `+${r.ajustementPct}%` : `${r.ajustementPct}%`}
                  </td>
                  <td className="py-2 text-slate-600 dark:text-slate-300">{r.motifArbitrage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 3 : SALLE D'ÉCHANGES & SIGNATURE DES PROTOCOLES INTERMINISTÉRIELS */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Handshake className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Salle d&apos;Échanges &amp; Protocoles d&apos;Engagement Interministériels</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Formalisation et suivi des pactes opérationnels entre Ministères (MEN, MFPTE, MFIN, MESRI/T, MJCAS, MASPFPE, MSP) et agences (ANFICT, FAFPA).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewProtoForm((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nouveau Protocole Interministériel</span>
          </button>
        </div>

        {showNewProtoForm && (
          <form
            onSubmit={handleCreateProtocol}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                required
                type="text"
                placeholder="Titre du protocole (ex: Convention Cantines Locales MEN–MAG–ANFICT)"
                value={newProto.titre}
                onChange={(e) => setNewProto((p) => ({ ...p, titre: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="Ministères / Entités (séparés par virgule)"
                value={newProto.ministeresText}
                onChange={(e) => setNewProto((p) => ({ ...p, ministeresText: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Objectif opérationnel mesurable..."
              value={newProto.objectifOperationnel}
              onChange={(e) => setNewProto((p) => ({ ...p, objectifOperationnel: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Engagement clé #1"
                value={newProto.engagementInitial}
                onChange={(e) => setNewProto((p) => ({ ...p, engagementInitial: e.target.value }))}
                className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <input
                type="date"
                value={newProto.echeance}
                onChange={(e) => setNewProto((p) => ({ ...p, echeance: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewProtoForm(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
              >
                Publier au Parapheur Interministériel
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {protocols.map((proto) => {
            const statusColor =
              proto.statut === 'SIGNE_ACTIF'
                ? 'text-emerald-700 dark:text-emerald-400'
                : proto.statut === 'ARBITRAGE_PRIMATURE'
                  ? 'text-rose-700 dark:text-rose-400'
                  : 'text-amber-700 dark:text-amber-400';

            return (
              <div key={proto.id} className="py-4 first:pt-1 last:pb-1 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span className="font-mono text-slate-600 dark:text-slate-400">{proto.reference}</span>
                      <span className="text-slate-400">·</span>
                      <span className={`font-bold ${statusColor}`}>{proto.statut.replace(/_/g, ' ')}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                        Échéance {proto.echeance}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">{proto.titre}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{proto.objectifOperationnel}</p>
                  </div>

                  <div className="text-left lg:text-right shrink-0 tabular-nums">
                    <div className="text-base font-black text-emerald-700 dark:text-emerald-400">
                      {proto.avancementPct}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {proto.signatairesValides.length} signataires validés
                    </div>
                  </div>
                </div>

                {/* Parties & engagements */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 space-y-1.5">
                    <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Engagements Réciproques</span>
                    </div>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                      {proto.engagementsCles.map((eng) => (
                        <li key={eng} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{eng}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 space-y-2">
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      <strong>Parties impliquées :</strong> {proto.ministeresImpliques.join(' · ')}
                    </div>
                    <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold">
                      <strong>Visas apposés :</strong> {proto.signatairesValides.join(' · ')}
                    </div>

                    {/* Barre signature interministérielle */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <select
                        value={selectedSignatoryByProto[proto.id] || 'MEN (SG / DRH / DIES)'}
                        onChange={(e) =>
                          setSelectedSignatoryByProto((prev) => ({
                            ...prev,
                            [proto.id]: e.target.value
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                      >
                        {SIGNATORY_OPTIONS.map((sig) => (
                          <option key={sig} value={sig}>
                            {sig}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleSignProtocol(proto)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Apposer Visa Interministériel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNotifyMessagerie(proto)}
                        className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                        <span>Notifier Messagerie</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
