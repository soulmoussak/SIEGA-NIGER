import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  FileCheck2, 
  ShieldCheck, 
  AlertTriangle, 
  Search, 
  PlusCircle, 
  FileText, 
  CheckCircle2, 
  Ban, 
  RefreshCw,
  X,
  Send,
  Download,
  Printer,
  Scale,
  Calendar,
  AlertOctagon,
  Eye,
  SlidersHorizontal,
  Check
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';

interface ModuleEnseignementPriveProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleEnseignementPrive: React.FC<ModuleEnseignementPriveProps> = ({ 
  currentUser,
  activeSubModule 
}) => {
  const [activeTab, setActiveTab] = useState<'AGREMENTS' | 'CONTROLES' | 'REGISTRE'>('AGREMENTS');
  const [searchEtab, setSearchEtab] = useState('');
  const [showNewAgrementModal, setShowNewAgrementModal] = useState(false);
  const [showMiseEnDemeureModal, setShowMiseEnDemeureModal] = useState(false);
  const [selectedEtabForSanction, setSelectedEtabForSanction] = useState<string>('AGR-2022-0033');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Synchronisation avec sous-menu
  useEffect(() => {
    if (activeSubModule === 'prv_agrements') {
      setActiveTab('AGREMENTS');
    } else if (activeSubModule === 'prv_controles') {
      setActiveTab('CONTROLES');
    } else if (activeSubModule === 'prv_registre') {
      setActiveTab('REGISTRE');
    }
  }, [activeSubModule]);

  const [agrementsList, setAgrementsList] = useState([
    {
      code: 'AGR-2024-0082',
      nomEtab: 'Complexe Scolaire Privé Al-Hilm',
      region: 'Niamey',
      promoteur: 'M. Adamou Harouna',
      cyclesAutorises: 'Maternelle, Primaire, Franco-Arabe',
      dateAgrement: '2024-08-15',
      dateExpiration: '2029-08-14',
      statut: 'VALIDE',
      derniereInspection: '2026-05-10 (Conforme)',
      enseignantsQualifiesPct: 92,
      effectifEleves: 480
    },
    {
      code: 'AGR-2025-0104',
      nomEtab: 'Collège & Lycée Privé La Fraternité',
      region: 'Maradi',
      promoteur: 'Mme Ousseina Salifou',
      cyclesAutorises: 'Premier Cycle & Second Cycle Général',
      dateAgrement: '2025-09-01',
      dateExpiration: '2030-08-31',
      statut: 'VALIDE',
      derniereInspection: '2026-04-18 (Conforme)',
      enseignantsQualifiesPct: 88,
      effectifEleves: 620
    },
    {
      code: 'AGR-2022-0033',
      nomEtab: 'École Primaire Privée Espoir du Sahel',
      region: 'Zinder',
      promoteur: 'M. Mounkaila Idrissa',
      cyclesAutorises: 'Primaire',
      dateAgrement: '2022-10-01',
      dateExpiration: '2027-09-30',
      statut: 'SUSPENDU',
      derniereInspection: '2026-09-05 (Défaut de qualification du personnel)',
      motifSanction: 'Mise en demeure non respectée concernant les diplômes requis des enseignants.',
      enseignantsQualifiesPct: 45,
      effectifEleves: 190
    }
  ]);

  const [misesEnDemeure, setMisesEnDemeure] = useState([
    {
      id: 'MED-2026-004',
      agrementCode: 'AGR-2022-0033',
      etabNom: 'École Primaire Privée Espoir du Sahel (Zinder)',
      motif: 'Non-conformité des diplômes pédagogiques (Moins de 60% d\'enseignants certifiés)',
      dateEmission: '2026-09-08',
      delaiJours: 30,
      statut: 'EN_ATTENTE_REGULARISATION',
      inspecteur: 'Inspecteur Régional DEPRI Zinder'
    },
    {
      id: 'MED-2026-005',
      agrementCode: 'AGR-2023-0112',
      etabNom: 'Collège Privé Renaissance Tahoua',
      motif: 'Non-conformité des installations sanitaires (Absence de latrines séparées)',
      dateEmission: '2026-09-15',
      delaiJours: 45,
      statut: 'TRAVAUX_ENGAGES',
      inspecteur: 'Commission Conjointe DIES / DEPRI'
    }
  ]);

  // Formulaire nouvel agrément
  const [formData, setFormData] = useState({
    nomEtab: '',
    region: 'Niamey',
    promoteur: '',
    cyclesAutorises: 'Primaire & Secondaire Général',
    locauxConformes: true,
    pctEnseignantsDiplomes: 85,
    quittanceTresor: 'TR-REC-2026-8910',
    baseLegale: 'Loi 98-12 d\'Orientation & Décret 2021-349'
  });

  // Formulaire nouvelle mise en demeure
  const [medFormData, setMedFormData] = useState({
    agrementCode: 'AGR-2024-0082',
    motif: 'Défaut de qualification pédagogique et effectifs pléthoriques par classe',
    delaiJours: 30
  });

  const handleCreateAgrement = async (e: React.FormEvent) => {
    e.preventDefault();
    const newCode = `AGR-2026-${String(agrementsList.length + 105).padStart(4, '0')}`;
    const newAgrement = {
      code: newCode,
      nomEtab: formData.nomEtab,
      region: formData.region,
      promoteur: formData.promoteur,
      cyclesAutorises: formData.cyclesAutorises,
      dateAgrement: new Date().toISOString().split('T')[0],
      dateExpiration: '2031-09-30',
      statut: 'VALIDE',
      derniereInspection: 'Enquête de commodo et incommodo favorable',
      enseignantsQualifiesPct: formData.pctEnseignantsDiplomes,
      effectifEleves: 0
    };

    setAgrementsList([newAgrement, ...agrementsList]);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DELIVRANCE_AGREMENT_ENSEIGNEMENT_PRIVE_DEPRI',
      entite: 'REF_ETABLISSEMENT_PRIVE',
      entiteId: newCode,
      baseLegaleConcernee: formData.baseLegale,
      donneesApres: JSON.stringify(newAgrement),
      statut: 'SUCCES'
    });

    setShowNewAgrementModal(false);
    setSuccessToast(`Arrêté ministériel d'agrément ${newCode} émis pour ${formData.nomEtab}.`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  const handleCreateMiseEnDemeure = async (e: React.FormEvent) => {
    e.preventDefault();
    const agr = agrementsList.find(a => a.code === medFormData.agrementCode);
    const newMed = {
      id: `MED-2026-${String(misesEnDemeure.length + 6).padStart(3, '0')}`,
      agrementCode: medFormData.agrementCode,
      etabNom: agr ? agr.nomEtab : medFormData.agrementCode,
      motif: medFormData.motif,
      dateEmission: new Date().toISOString().split('T')[0],
      delaiJours: medFormData.delaiJours,
      statut: 'EN_ATTENTE_REGULARISATION',
      inspecteur: `${currentUser.prenom} ${currentUser.nom} (DEPRI)`
    };

    setMisesEnDemeure([newMed, ...misesEnDemeure]);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'NOTIFICATION_MISE_EN_DEMEURE_DEPRI',
      entite: 'REF_ETABLISSEMENT_PRIVE',
      entiteId: medFormData.agrementCode,
      baseLegaleConcernee: 'TJ-LOI-98-12',
      donneesApres: JSON.stringify(newMed),
      statut: 'SUCCES'
    });

    setShowMiseEnDemeureModal(false);
    setSuccessToast(`Mise en demeure ${newMed.id} notifiée à l'établissement avec délai légal de ${medFormData.delaiJours} jours.`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  const handleActionAgrement = async (code: string, action: string) => {
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `AGREMENT_ACTION_${action}`,
      entite: 'REF_ETABLISSEMENT_PRIVE',
      entiteId: code,
      baseLegaleConcernee: 'TJ-LOI-98-12',
      statut: 'SUCCES'
    });
    setSuccessToast(`Opération ${action} enregistrée avec succès pour l'agrément ${code} (traçabilité DEPRI).`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const filtered = agrementsList.filter(a => 
    a.nomEtab.toLowerCase().includes(searchEtab.toLowerCase()) ||
    a.promoteur.toLowerCase().includes(searchEtab.toLowerCase()) ||
    a.code.toLowerCase().includes(searchEtab.toLowerCase()) ||
    a.region.toLowerCase().includes(searchEtab.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Titre II.5 DEPRI & Titre V.15 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Direction DEPRI · Titre V.15
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Agréments, Autorisations d'Ouverture & Contrôles
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Enseignement Privé, Agréments & Suivi Réglementaire
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Délivrance des arrêtés ministériels d'agrément, enquêtes de conformité des locaux, respect des ratios de qualification du personnel enseignant et registre national DEPRI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowNewAgrementModal(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Nouvel Agrément (FORM_DEPRI_01)
            </button>
            <button
              onClick={() => setShowMiseEnDemeureModal(true)}
              className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4" />
              Notifier Mise en Demeure
            </button>
          </div>
        </div>

        {successToast && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Global KPIs Enseignement Privé */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-slate-500 font-medium">Établissements Privés Agréés</span>
            <div className="text-lg font-black text-slate-900 mt-1 tabular-nums">2 480 Écoles & Collèges</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-slate-500 font-medium">Part de la Scolarisation</span>
            <div className="text-lg font-black text-emerald-700 mt-1 tabular-nums">14.6% des Élèves Nationaux</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-slate-500 font-medium">Agréments en Suspens / Sanctions</span>
            <div className="text-lg font-black text-amber-700 mt-1 tabular-nums">18 Dossiers sous Inspection</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-1 ">
        <button
          onClick={() => setActiveTab('AGREMENTS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'AGREMENTS' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          Agréments & Autorisations d'Ouverture
        </button>

        <button
          onClick={() => setActiveTab('CONTROLES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'CONTROLES' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          Contrôles de Conformité & Mises en Demeure
        </button>

        <button
          onClick={() => setActiveTab('REGISTRE')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'REGISTRE' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-blue-600" />
          Registre National DEPRI (Tous Cycles)
        </button>
      </div>

      {/* TAB 1: AGREMENTS */}
      {activeTab === 'AGREMENTS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher par nom d'établissement, promoteur ou code..."
                value={searchEtab}
                onChange={(e) => setSearchEtab(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <span className="text-xs text-slate-500 font-medium">
              Arrêté ministériel obligatoire pour toute ouverture (Art. 46 Arr. 0116)
            </span>
          </div>

          <div className="space-y-3">
            {filtered.map(agr => (
              <div 
                key={agr.code}
                className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 bg-slate-200 px-2 py-0.5 rounded">{agr.code}</span>
                    <strong className="text-slate-900 text-sm">{agr.nomEtab}</strong>
                    <span className="text-slate-500">({agr.region})</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    agr.statut === 'VALIDE' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {agr.statut}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700">
                  <div><strong>Promoteur Légal :</strong> {agr.promoteur}</div>
                  <div><strong>Cycles Homologués :</strong> {agr.cyclesAutorises}</div>
                  <div><strong>Validité Arrêté :</strong> Jusqu'au {agr.dateExpiration}</div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500 font-medium">Dernier contrôle : {agr.derniereInspection}</span>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      Qualification corps enseignant : {agr.enseignantsQualifiesPct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleActionAgrement(agr.code, 'RENOUVELLEMENT')}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded font-semibold text-[11px] cursor-pointer"
                    >
                      Renouveler
                    </button>
                    <button
                      onClick={() => handleActionAgrement(agr.code, 'INSPECTION')}
                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded font-semibold text-[11px] cursor-pointer"
                    >
                      Programmer Visite
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CONTROLES & MISES EN DEMEURE */}
      {activeTab === 'CONTROLES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Mises en Demeure Réglementaires & Constats d'Infraction (Titre V.15)
              </h3>
              <p className="text-xs text-slate-500">
                Suivi des sanctions administratives en cas de non-respect des normes sanitaires, pédagogiques ou sécuritaires.
              </p>
            </div>
            <button
              onClick={() => setShowMiseEnDemeureModal(true)}
              className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Nouvelle Notification
            </button>
          </div>

          <div className="space-y-3">
            {misesEnDemeure.map(med => (
              <div key={med.id} className="p-4 rounded-lg border border-amber-200 bg-amber-50/50 space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-amber-900 bg-amber-200 px-2 py-0.5 rounded">{med.id}</span>
                    <strong className="text-slate-900">{med.etabNom}</strong>
                    <span className="font-mono text-slate-500">({med.agrementCode})</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                    Délai légal : {med.delaiJours} jours
                  </span>
                </div>

                <div className="text-slate-800">
                  <strong>Motif officiel de l'infraction :</strong> {med.motif}
                </div>

                <div className="pt-2 border-t border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span>Notifié le : {med.dateEmission} par <strong>{med.inspecteur}</strong></span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleActionAgrement(med.agrementCode, 'REGULARISATION_CONSTATEE')}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold cursor-pointer"
                    >
                      Constater Régularisation
                    </button>
                    <button
                      onClick={() => handleActionAgrement(med.agrementCode, 'SUSPENSION_IMMEDIATE')}
                      className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-bold cursor-pointer"
                    >
                      Prononcer Suspension
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: REGISTRE NATIONAL DEPRI */}
      {activeTab === 'REGISTRE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                Matrice Nationale Homologuée de l'Enseignement Privé (DEPRI)
              </h3>
              <p className="text-xs text-slate-500">
                Inventaire consolidé des autorisations d'ouverture et arrêtés d'agrément de l'ensemble du territoire national.
              </p>
            </div>
            <button
              onClick={() => {
                setSuccessToast("Export du registre national DEPRI généré avec succès (Format CSV / Excel)");
                setTimeout(() => setSuccessToast(null), 4000);
              }}
              className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Exporter Registre National (CSV)
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Numéro Agrément</th>
                  <th className="py-2.5 px-3">Nom de l'Établissement</th>
                  <th className="py-2.5 px-3">Région</th>
                  <th className="py-2.5 px-3">Promoteur</th>
                  <th className="py-2.5 px-3">Cycles</th>
                  <th className="py-2.5 px-3 text-center">Taux Qualif. Staff</th>
                  <th className="py-2.5 px-3 text-center">Statut Juridique</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {agrementsList.map(agr => (
                  <tr key={agr.code} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{agr.code}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{agr.nomEtab}</td>
                    <td className="py-2.5 px-3 text-slate-700">{agr.region}</td>
                    <td className="py-2.5 px-3 text-slate-700">{agr.promoteur}</td>
                    <td className="py-2.5 px-3 text-slate-600 text-[11px]">{agr.cyclesAutorises}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-700">{agr.enseignantsQualifiesPct}%</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        agr.statut === 'VALIDE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {agr.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL : NOUVEL AGREMENT (FORM_DEPRI_01) */}
      {showNewAgrementModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-emerald-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-300" />
                <div>
                  <h3 className="text-sm font-bold">Demande d'Agrément / Autorisation d'Ouverture</h3>
                  <p className="text-[11px] text-emerald-200 font-mono">FORM_DEPRI_01 · Direction DEPRI</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewAgrementModal(false)}
                className="text-emerald-200 hover:text-white p-1 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAgrement} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Nom Officiel de l'Établissement Privé *</label>
                <input
                  type="text"
                  placeholder="Ex: Complexe Scolaire Privé Lumière du Sahel"
                  value={formData.nomEtab}
                  onChange={e => setFormData({ ...formData, nomEtab: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Région Déconcentrée *</label>
                  <select
                    value={formData.region}
                    onChange={e => setFormData({ ...formData, region: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Promoteur Responsable Légal *</label>
                  <input
                    type="text"
                    placeholder="Nom complet du promoteur"
                    value={formData.promoteur}
                    onChange={e => setFormData({ ...formData, promoteur: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Cycles Enseignement Sollicités *</label>
                <select
                  value={formData.cyclesAutorises}
                  onChange={e => setFormData({ ...formData, cyclesAutorises: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="Maternelle & Primaire">Maternelle & Primaire</option>
                  <option value="Primaire & Franco-Arabe">Primaire & Franco-Arabe</option>
                  <option value="Premier Cycle (Collège / CEG)">Premier Cycle (Collège / CEG)</option>
                  <option value="Secondaire Général (Lycée)">Secondaire Général (Lycée)</option>
                  <option value="Enseignement Technique & Professionnel">Enseignement Technique & Professionnel</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">% Enseignants Certifiés Diplômés *</label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={formData.pctEnseignantsDiplomes}
                    onChange={e => setFormData({ ...formData, pctEnseignantsDiplomes: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Quittance Droits d'Agrément Trésor *</label>
                  <input
                    type="text"
                    value={formData.quittanceTresor}
                    onChange={e => setFormData({ ...formData, quittanceTresor: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Base légale appliquée : <strong>{formData.baseLegale}</strong> (Enquête de commodo et incommodo obligatoire).</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewAgrementModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Soumettre pour Signature Ministérielle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : NOUVELLE MISE EN DEMEURE */}
      {showMiseEnDemeureModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-amber-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-300" />
                <div>
                  <h3 className="text-sm font-bold">Notification Officielle de Mise en Demeure</h3>
                  <p className="text-[11px] text-amber-200 font-mono">Direction DEPRI · Procédure Contradictoire</p>
                </div>
              </div>
              <button
                onClick={() => setShowMiseEnDemeureModal(false)}
                className="text-amber-200 hover:text-white p-1 rounded-lg hover:bg-amber-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMiseEnDemeure} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Établissement Visé *</label>
                <select
                  value={medFormData.agrementCode}
                  onChange={e => setMedFormData({ ...medFormData, agrementCode: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs font-semibold focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  {agrementsList.map(a => (
                    <option key={a.code} value={a.code}>
                      {a.code} - {a.nomEtab} ({a.region})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Délai Réglementaire Accordé (Jours) *</label>
                <select
                  value={medFormData.delaiJours}
                  onChange={e => setMedFormData({ ...medFormData, delaiJours: Number(e.target.value) })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold text-amber-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  <option value={15}>15 jours (Urgence de sécurité ou hygiène)</option>
                  <option value={30}>30 jours (Régularisation des diplômes et contrats)</option>
                  <option value={45}>45 jours (Aménagements matériels et clôtures)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Motif de l'Infraction & Articles Violes *</label>
                <textarea
                  rows={3}
                  value={medFormData.motif}
                  onChange={e => setMedFormData({ ...medFormData, motif: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-[11px] text-amber-800 flex items-center gap-2">
                <Scale className="w-4 h-4 text-amber-700 shrink-0" />
                <span>À l'expiration du délai sans mise en conformité, l'arrêté d'agrément est suspendu de plein droit par le Ministre.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowMiseEnDemeureModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Signer et Notifier la Mise en Demeure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
