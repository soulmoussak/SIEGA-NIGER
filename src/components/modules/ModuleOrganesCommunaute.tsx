import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Building2, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  HeartHandshake, 
  AlertCircle, 
  PlusCircle, 
  Shield, 
  UtensilsCrossed, 
  FileCheck,
  X,
  Send,
  Vote,
  Compass,
  Award,
  Sparkles
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';

interface ModuleOrganesCommunauteProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleOrganesCommunaute: React.FC<ModuleOrganesCommunauteProps> = ({ 
  currentUser,
  activeSubModule 
}) => {
  const [activeTab, setActiveTab] = useState<'ORGANES' | 'AG' | 'PAO' | 'MEDIATION' | 'CANTINES'>('ORGANES');
  const [showPvModal, setShowPvModal] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Synchronisation avec sous-menu
  useEffect(() => {
    if (activeSubModule === 'cog_comites') {
      setActiveTab('ORGANES');
    } else if (activeSubModule === 'cog_ag') {
      setActiveTab('AG');
    } else if (activeSubModule === 'cog_pao') {
      setActiveTab('PAO');
    }
  }, [activeSubModule]);

  const collegialOrgans = [
    { code: 'CRE', nom: 'Conseil Régional de l\'Éducation', niveau: 'Régional', president: 'Gouverneur de Région', rapporteur: 'Directeur Régional (DREN)', reunion: '2 fois par an', statut: 'SESSION_CONVOQUEE' },
    { code: 'CSRE', nom: 'Conseil Sous-Régional de l\'Éducation', niveau: 'Départemental', president: 'Préfet de Département', rapporteur: 'Directeur Départemental (DDEN)', reunion: '2 fois par an', statut: 'ACTIF' },
    { code: 'CGDES', nom: 'Comité de Gestion Décentralisée des Établissements', niveau: 'Établissement Public', president: 'Représentant Parents / Communauté', rapporteur: 'Directeur d\'école', reunion: 'Trimestrielle', statut: 'ACTIF' },
    { code: 'COGES', nom: 'Comité de Gestion des Écoles Communautaires', niveau: 'École Communautaire', president: 'Président Communautaire', rapporteur: 'Secrétaire COGES', reunion: 'Trimestrielle', statut: 'ACTIF' },
    { code: 'GOUV_SCOLAIRE', nom: 'Gouvernement Scolaire des Élèves', niveau: 'Établissement', president: 'Président du Gouvernement Scolaire (Élève)', rapporteur: 'Surveillant / Enseignant', reunion: 'Mensuelle', statut: 'ACTIF' }
  ];

  const [agElectives, setAgElectives] = useState([
    { id: 'AG-2026-01', etab: 'École Primaire Château 1 Niamey', dateDerniereElection: '2024-10-15', dateEcheance: '2026-10-14', quorumAtteint: '91% des parents', presidentElu: 'Elhadj Salifou Mounkaila', statut: 'RENOUVELLEMENT_IMMINENT' },
    { id: 'AG-2026-02', etab: 'CEG Gamkalley Niamey', dateDerniereElection: '2025-11-20', dateEcheance: '2027-11-19', quorumAtteint: '87% des parents', presidentElu: 'M. Ousseini Dan Gado', statut: 'MANDAT_REGULIER' },
    { id: 'AG-2026-03', etab: 'École Primaire Kollo 2', dateDerniereElection: '2026-01-10', dateEcheance: '2028-01-09', quorumAtteint: '94% des parents', presidentElu: 'Mme Balkissa Idrissa', statut: 'MANDAT_REGULIER' }
  ]);

  const [plansActionPao, setPlansActionPao] = useState([
    { id: 'PAO-2026-08', etab: 'École Primaire Château 1', titre: 'Plantation d\'arbres d\'ombrage & Clôture vive anti-vent', budgetCommunautaire: 850000, contributionMairie: 500000, avancement: '75%', statut: 'EN_COURS' },
    { id: 'PAO-2026-09', etab: 'CEG Gamkalley', titre: 'Réfection de 4 blocs sanitaires et raccordement au réseau d\'eau', budgetCommunautaire: 1400000, contributionMairie: 1200000, avancement: '90%', statut: 'EN_FINITION' },
    { id: 'PAO-2026-10', etab: 'École Primaire Kollo 2', titre: 'Construction d\'un hangar abri-cantine en matériaux locaux durables', budgetCommunautaire: 650000, contributionMairie: 400000, avancement: '100%', statut: 'ACHEVE' }
  ]);

  const mediations = [
    { id: 'MED-2026-01', etab: 'École Primaire Château 1', motif: 'Prévention abandon scolaire de 2 jeunes filles pour motif familial', mediateur: 'Elhadj Salifou Mounkaila', statut: 'RESOLU', date: '2026-09-16', resultat: 'Accord signé avec les tuteurs, retour en classe effectif' },
    { id: 'MED-2026-02', etab: 'CEG Gamkalley', motif: 'Règlement d\'un conflit de voisinage et protection de l\'enceinte scolaire', mediateur: 'Chef de Quartier Gamkalley', statut: 'EN_COURS', date: '2026-09-20', resultat: 'Médiation avec la commune et le comité de quartier' }
  ];

  const cantines = [
    { etab: 'EP Château 1', beneficiaires: 280, rationJournaliere: 'Riz enrichi + Niébé + Huile vitaminée', approvisionneur: 'PAM / MEN Subvention', responsable: 'Mme Aïchatou Boureima', stockJours: 35, statut: 'APPROVISIONNE' },
    { etab: 'EP Kollo 2', beneficiaires: 320, rationJournaliere: 'Mil local + Haricot + Sel iodé', approvisionneur: 'Production locale COGES', responsable: 'M. Harouna Ide', stockJours: 42, statut: 'APPROVISIONNE' }
  ];

  // Formulaire PV de réunion
  const [pvForm, setPvForm] = useState({
    organe: 'CGDES',
    etabNom: 'École Primaire Château 1',
    dateReunion: new Date().toISOString().split('T')[0],
    presentsCount: 42,
    cotisationsCollectees: 280000,
    resolutions: 'Approbation du compte de gestion trimestriel et engagement de réparation de la toiture du bâtiment B.',
    baseLegale: 'Décret portant création et attributions des CGDES / COGES (Titre VII CCT)'
  });

  const handleSubmitPv = async (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `PV-${pvForm.organe}-${Date.now().toString().slice(-4)}`;
    
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ENREGISTREMENT_PV_ASSEMBLEE_CGDES',
      entite: 'COMMUNAUTE_PV',
      entiteId: newId,
      baseLegaleConcernee: pvForm.baseLegale,
      donneesApres: JSON.stringify(pvForm),
      statut: 'SUCCES'
    });

    setShowPvModal(false);
    setSuccessToast(`PV ${newId} pour ${pvForm.etabNom} enregistré avec succès et transmis à la DDEN.`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header Titre VII & Titre V.9 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Titre VII CCT · 23 Organes Collégiaux
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Participation Communautaire & Gestion Décentralisée
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Organes Collégiaux, CGDES/COGES & Engagement Communautaire
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Gouvernance partagée avec les parents d'élèves (APE), chefs traditionnels, mairies, cantines scolaires et médiateurs pour la rétention scolaire et la scolarisation des filles.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPvModal(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Nouveau PV de Réunion (FORM_ETAB_20)
            </button>
          </div>
        </div>

        {successToast && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-1 ">
        <button
          onClick={() => setActiveTab('ORGANES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'ORGANES' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          Les 23 Organes Collégiaux (CRE, CSRE, CGDES...)
        </button>

        <button
          onClick={() => setActiveTab('AG')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'AG' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Vote className="w-3.5 h-3.5 text-blue-600" />
          Assemblées Générales Électives
        </button>

        <button
          onClick={() => setActiveTab('PAO')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'PAO' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-amber-600" />
          Plans d'Action Communautaire (PAO)
        </button>

        <button
          onClick={() => setActiveTab('MEDIATION')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'MEDIATION' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          Médiation & Prévention des Abandons
        </button>

        <button
          onClick={() => setActiveTab('CANTINES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'CANTINES' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UtensilsCrossed className="w-3.5 h-3.5" />
          Cantines Scolaires & Nutrition
        </button>
      </div>

      {/* TAB 1: ORGANES */}
      {activeTab === 'ORGANES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Cadre Organique de Concertation et de Décision Partagée
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {collegialOrgans.map(org => (
              <div key={org.code} className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 font-bold">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px]">{org.code}</span>
                    <span className="text-slate-900">{org.nom}</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                    {org.statut}
                  </span>
                </div>
                <div className="text-slate-700 space-y-0.5">
                  <div><strong>Niveau d'implantation :</strong> {org.niveau}</div>
                  <div><strong>Président d'Office :</strong> {org.president}</div>
                  <div><strong>Rapporteur :</strong> {org.rapporteur}</div>
                  <div><strong>Périodicité des Réunions :</strong> {org.reunion}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ASSEMBLEES GENERALES ELECTIVES */}
      {activeTab === 'AG' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Vote className="w-4 h-4 text-blue-600" />
                Suivi des Mandats & Assemblées Générales Électives COGES / CGDES
              </h3>
              <p className="text-xs text-slate-500">
                Garantie de la légitimité démocratique des bureaux communautaires et respect du renouvellement biennal obligatoire.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Établissement</th>
                  <th className="py-2.5 px-3">Président Élu</th>
                  <th className="py-2.5 px-3">Dernière Élection</th>
                  <th className="py-2.5 px-3">Échéance Mandat</th>
                  <th className="py-2.5 px-3 text-center">Participation / Quorum</th>
                  <th className="py-2.5 px-3 text-center">Statut Légal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {agElectives.map(ag => (
                  <tr key={ag.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{ag.etab}</td>
                    <td className="py-2.5 px-3 text-slate-800">{ag.presidentElu}</td>
                    <td className="py-2.5 px-3 text-slate-600 font-mono">{ag.dateDerniereElection}</td>
                    <td className="py-2.5 px-3 text-slate-600 font-mono">{ag.dateEcheance}</td>
                    <td className="py-2.5 px-3 text-center font-semibold text-emerald-700">{ag.quorumAtteint}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ag.statut === 'RENOUVELLEMENT_IMMINENT' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {ag.statut === 'RENOUVELLEMENT_IMMINENT' ? 'Renouvellement Requis' : 'Régulier'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PLANS D'ACTION COMMUNAUTAIRE (PAO) */}
      {activeTab === 'PAO' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-600" />
                Plans d'Action Opérationnels Communautaires (PAO)
              </h3>
              <p className="text-xs text-slate-500">
                Initiatives locales financées par les cotisations APE, les subventions municipales et le travail communautaire bénévole.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {plansActionPao.map(pao => (
              <div key={pao.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">{pao.id}</span>
                    <strong className="text-slate-900 text-sm">{pao.titre}</strong>
                  </div>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                    pao.statut === 'ACHEVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {pao.statut} ({pao.avancement})
                  </span>
                </div>
                <div className="text-slate-700"><strong>Établissement :</strong> {pao.etab}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 text-[11px] pt-1 border-t border-slate-200">
                  <div>Cotisations Parents : <strong className="text-slate-900">{pao.budgetCommunautaire.toLocaleString()} FCFA</strong></div>
                  <div>Subvention Commune/Mairie : <strong className="text-emerald-700">{pao.contributionMairie.toLocaleString()} FCFA</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MEDIATION */}
      {activeTab === 'MEDIATION' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Fiches de Médiation & Protection Contre les Abandons (Titre V.9 N° 3 & 8)
          </h3>

          <div className="space-y-3">
            {mediations.map(med => (
              <div key={med.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{med.id}</span>
                    <strong className="text-slate-900">{med.etab}</strong>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    med.statut === 'RESOLU' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {med.statut}
                  </span>
                </div>
                <div><strong>Objet de la médiation :</strong> {med.motif}</div>
                <div className="text-slate-500">Médiateur mandaté : {med.mediateur} · Date d'intervention : {med.date}</div>
                <div className="p-2.5 bg-white rounded border border-slate-200 text-emerald-800 font-medium">
                  Résultat : {med.resultat}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CANTINES */}
      {activeTab === 'CANTINES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Réseau National des Cantines Scolaires (Titre V.9 N° 6)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cantines.map((c, i) => (
              <div key={i} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                  <span>{c.etab}</span>
                  <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[10px]">{c.statut}</span>
                </div>
                <div><strong>Élèves Rationnaires :</strong> {c.beneficiaires} enfants nourris chaque midi</div>
                <div><strong>Menu & Ration :</strong> {c.rationJournaliere}</div>
                <div><strong>Source de Financement :</strong> {c.approvisionneur}</div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-slate-600 font-semibold">
                  <span>Responsable: {c.responsable}</span>
                  <span className="text-emerald-800 font-bold">Autonomie stock: {c.stockJours} jours</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL : NOUVEAU PV DE REUNION (FORM_ETAB_20) */}
      {showPvModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-emerald-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-300" />
                <div>
                  <h3 className="text-sm font-bold">Procès-Verbal de Réunion CGDES / COGES</h3>
                  <p className="text-[11px] text-emerald-200 font-mono">FORM_ETAB_20 · Participation Communautaire</p>
                </div>
              </div>
              <button
                onClick={() => setShowPvModal(false)}
                className="text-emerald-200 hover:text-white p-1 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPv} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Organe Collégial *</label>
                  <select
                    value={pvForm.organe}
                    onChange={e => setPvForm({ ...pvForm, organe: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="CGDES">CGDES (Comité de Gestion Établissement Public)</option>
                    <option value="COGES">COGES (École Communautaire)</option>
                    <option value="APE">Association des Parents d'Élèves (APE)</option>
                    <option value="GOUV_SCOLAIRE">Gouvernement Scolaire</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Date de la Séance *</label>
                  <input
                    type="date"
                    value={pvForm.dateReunion}
                    onChange={e => setPvForm({ ...pvForm, dateReunion: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Nom de l'Établissement Scolaire *</label>
                <input
                  type="text"
                  placeholder="Ex: École Primaire Château 1, CEG Gamkalley"
                  value={pvForm.etabNom}
                  onChange={e => setPvForm({ ...pvForm, etabNom: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Nombre de Membres Présents *</label>
                  <input
                    type="number"
                    min="5"
                    max="500"
                    value={pvForm.presentsCount}
                    onChange={e => setPvForm({ ...pvForm, presentsCount: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Cotisations Collectées (FCFA) *</label>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    value={pvForm.cotisationsCollectees}
                    onChange={e => setPvForm({ ...pvForm, cotisationsCollectees: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Résolutions Adoptées & Décisions *</label>
                <textarea
                  rows={3}
                  value={pvForm.resolutions}
                  onChange={e => setPvForm({ ...pvForm, resolutions: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Ce PV est signé conjointement par le Président Communautaire et le Directeur d'école, puis notifié à la DDEN.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPvModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Sceller et Enregistrer le PV
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
