import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Search, 
  Filter, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Users, 
  Calendar, 
  Download, 
  Printer, 
  QrCode, 
  ShieldCheck,
  PlusCircle,
  FileCheck
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { MinisterialExportButton } from '../common/MinisterialExportButton';

interface ModuleExamensProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleExamens: React.FC<ModuleExamensProps> = ({ currentUser, activeSubModule }) => {
  const [activeTab, setActiveTab] = useState<'EXAMENS' | 'CANDIDATS' | 'JURYS' | 'DELIBERATIONS'>('EXAMENS');
  const [selectedExamen, setSelectedExamen] = useState<string>('BAC-2026');
  const [searchCandidat, setSearchCandidat] = useState('');
  const [selectedResultDoc, setSelectedResultDoc] = useState<any | null>(null);

  // Sync with activeSubModule from Sidebar
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'exa_centres') setActiveTab('EXAMENS');
    else if (activeSubModule === 'exa_jurys') setActiveTab('JURYS');
    else if (activeSubModule === 'exa_notes') setActiveTab('DELIBERATIONS');
    else if (activeSubModule === 'exa_attestations') setActiveTab('CANDIDATS');
  }, [activeSubModule]);

  const examensData = [
    {
      code: 'BAC-2026',
      nom: 'Baccalauréat National Session 2026',
      cycle: 'Secondaire (Lycée)',
      candidatsInscrits: 84500,
      centresExamens: 215,
      tauxAdmissibilite: '51.4%',
      statut: 'DELIBERATIONS_TERMINEES',
      dateEpreuve: 'Du 15 au 20 Juin 2026',
      baseLegale: 'Arrêté n°0116/MEN/SG/DL (Direction DEC/OS)'
    },
    {
      code: 'BEPC-2026',
      nom: 'Brevet d\'Études du Premier Cycle (BEPC)',
      cycle: 'Moyen (Collège / CEG)',
      candidatsInscrits: 142000,
      centresExamens: 480,
      tauxAdmissibilite: '48.9%',
      statut: 'DELIBERATIONS_TERMINEES',
      dateEpreuve: 'Du 02 au 06 Juin 2026',
      baseLegale: 'Arrêté n°0116/MEN/SG/DL'
    },
    {
      code: 'CEP-2026',
      nom: 'Certificat de Fin d\'Études du Premier Degré (CFEPD / CEP)',
      cycle: 'Primaire (CM2)',
      candidatsInscrits: 310000,
      centresExamens: 1250,
      tauxAdmissibilite: '62.7%',
      statut: 'RESULTATS_PUBLIES',
      dateEpreuve: 'Du 22 au 25 Mai 2026',
      baseLegale: 'Arrêté n°0116 & 0117/MEN/SG/DL'
    }
  ];

  const candidatsList = [
    {
      numTable: 'BAC-NIA-00412',
      nom: 'Oumarou',
      prenom: 'Mahamadou',
      sexe: 'M',
      dateNais: '2008-11-03',
      centre: 'Lycée Kassey Niamey',
      serie: 'Série D (Scientifique)',
      moyenne: '14.85 / 20',
      decision: 'ADMIS',
      mention: 'Bien',
      qrToken: 'NER-BAC-2026-KAS-00412-SHA256'
    },
    {
      numTable: 'BAC-NIA-00413',
      nom: 'Seydou',
      prenom: 'Hadiza',
      sexe: 'F',
      dateNais: '2008-05-19',
      centre: 'Lycée Kassey Niamey',
      serie: 'Série A4 (Littéraire)',
      moyenne: '12.40 / 20',
      decision: 'ADMIS',
      mention: 'Assez Bien',
      qrToken: 'NER-BAC-2026-KAS-00413-SHA256'
    },
    {
      numTable: 'BAC-NIA-00414',
      nom: 'Amadou',
      prenom: 'Ibrahim',
      sexe: 'M',
      dateNais: '2007-09-12',
      centre: 'Lycée Kassey Niamey',
      serie: 'Série C (Mathématiques)',
      moyenne: '09.50 / 20',
      decision: 'ORAL_CONTROLE',
      mention: 'Passable',
      qrToken: 'NER-BAC-2026-KAS-00414-SHA256'
    },
    {
      numTable: 'BAC-MAR-01201',
      nom: 'Dan Baba',
      prenom: 'Amina',
      sexe: 'F',
      dateNais: '2008-02-14',
      centre: 'Lycée Dan Baskoré Maradi',
      serie: 'Série D (Scientifique)',
      moyenne: '15.60 / 20',
      decision: 'ADMIS',
      mention: 'Bien',
      qrToken: 'NER-BAC-2026-MAR-01201-SHA256'
    }
  ];

  const jurysList = [
    {
      centre: 'Centre N° 01 - Lycée Kassey Niamey',
      president: 'Dr. Abdoulaye Mounkaila (Enseignant-Chercheur UAM)',
      vicePresident: 'M. Harouna Ide (Inspecteur IESG Niamey)',
      surveillantsAffectes: 36,
      correcteursAffectes: 24,
      salles: 18,
      statutJury: 'PV_CLOTURE_VALIDE'
    },
    {
      centre: 'Centre N° 12 - Lycée Dan Baskoré Maradi',
      president: 'Dr. Salissou Rabo (Université Dan Dicko Dankoulodo)',
      vicePresident: 'Mme Zeinabou Dan Kande (Inspectrice IESG)',
      surveillantsAffectes: 40,
      correcteursAffectes: 28,
      salles: 20,
      statutJury: 'PV_CLOTURE_VALIDE'
    }
  ];

  const handleGenerateAttestation = async (candidat: any) => {
    setSelectedResultDoc(candidat);
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'GENERATION_ATTESTATION_OFFICIELLE_REUSSITE',
      entite: 'REF_ELEVE',
      entiteId: candidat.numTable,
      baseLegaleConcernee: 'TJ-LOI-98-12',
      statut: 'SUCCES'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Titre V.7 & Titre II.5 DEC/OS */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Direction DEC/OS · Titre V.7
              </span>
              <span className="text-xs font-semibold text-slate-500">
                11 Procédures & Documents d'Examens d'État
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Gestion Intégrée des Examens Nationaux & Concours Scolaires
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Inscriptions, convocations, jurys officiels, délibérations sécurisées, publication des admis et délivrance des attestations et diplômes avec QR Code vérifiable.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimer Palmarès
            </button>
          </div>
        </div>

        {/* Examens Switcher */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {examensData.map(ex => (
            <div
              key={ex.code}
              onClick={() => setSelectedExamen(ex.code)}
              className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                selectedExamen === ex.code 
                  ? 'bg-emerald-50/70 border-emerald-400 ring-1 ring-emerald-300' 
                  : 'bg-slate-50 border-slate-200 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                <span>{ex.code}</span>
                <span className="text-[10px] text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded">
                  {ex.tauxAdmissibilite} Réussite
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-700 mt-1 line-clamp-1">{ex.nom}</div>
              <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                <span>{ex.candidatsInscrits.toLocaleString()} inscrits</span>
                <span>{ex.centresExamens} centres</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab('EXAMENS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'EXAMENS' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          Session Active & Indicateurs
        </button>

        <button
          onClick={() => setActiveTab('CANDIDATS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'CANDIDATS' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Palmarès & Candidats Admis
        </button>

        <button
          onClick={() => setActiveTab('JURYS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'JURYS' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Composition des Jurys & Surveillance
        </button>
      </div>

      {/* TAB 1: SESSION ACTIVE */}
      {activeTab === 'EXAMENS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Dispositif Opérationnel : {examensData.find(e => e.code === selectedExamen)?.nom}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Calendrier Officiel</span>
              <div className="text-sm font-bold text-slate-900">{examensData.find(e => e.code === selectedExamen)?.dateEpreuve}</div>
              <p className="text-[11px] text-slate-500">Conformité au calendrier académique national du MEN.</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Centres d'Écrit & Correction</span>
              <div className="text-sm font-bold text-slate-900">{examensData.find(e => e.code === selectedExamen)?.centresExamens} Centres Nationaux</div>
              <p className="text-[11px] text-slate-500">Répartis sur les 8 DREN et les 63 départements.</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Sécurité & Anti-Fraude</span>
              <div className="text-sm font-bold text-emerald-700">QR Code Sécurisé Actif</div>
              <p className="text-[11px] text-slate-500">Validation biométrique et protocole de scellés numériques.</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PALMARES DES CANDIDATS */}
      {activeTab === 'CANDIDATS' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par numéro de table ou nom de candidat..."
                  value={searchCandidat}
                  onChange={(e) => setSearchCandidat(e.target.value)}
                  className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-medium">
                  {candidatsList.length} résultats chargés pour la session
                </span>
                <MinisterialExportButton
                  title={`Palmarès Officiel des Candidats - Examen ${selectedExamen}`}
                  subtitle="Direction des Examens et Concours (DEXCO) · Délibération Officielle Scellée"
                  category="PROCÈS-VERBAL OFFICIEL DE DÉLIBÉRATION"
                  legalBase="Loi N° 98-12 d'Orientation du Système Éducatif & Arrêtés Nationaux d'Organisation des Examens"
                  themeColor="EMERAUDE"
                  buttonLabel="Exporter Palmarès PDF"
                  variant="outline"
                  filename={`PALMARES_OFFICIEL_${selectedExamen}_${new Date().toISOString().split('T')[0]}`}
                  columns={[
                    { header: "N° TABLE", key: "numTable", width: 1.2 },
                    { header: "NOM & PRÉNOM", key: "nomPrenom", width: 2.2, format: (_v, r) => `${r.nom} ${r.prenom}` },
                    { header: "CENTRE D'EXAMEN", key: "centre", width: 2 },
                    { header: "SÉRIE / OPTION", key: "serie", width: 1.2 },
                    { header: "MOYENNE", key: "moyenne", width: 1, align: "center" },
                    { header: "DÉCISION", key: "decision", width: 1.2 },
                    { header: "MENTION", key: "mention", width: 1.2, format: (v) => v || '-' }
                  ]}
                  data={candidatsList}
                  metrics={[
                    { label: "Total Candidats", value: candidatsList.length },
                    { label: "Admis", value: candidatsList.filter(c => c.decision === 'Admis').length },
                    { label: "Ajournés / Échecs", value: candidatsList.filter(c => c.decision !== 'Admis').length },
                    { label: "Taux de Réussite", value: `${Math.round((candidatsList.filter(c => c.decision === 'Admis').length / (candidatsList.length || 1)) * 100)}%` }
                  ]}
                  notes={[
                    "Procès-verbal de délibération arrêté sous le contrôle de la commission nationale des examens.",
                    "Attestations et diplômes scellés par QR Code sécurisé et archivage WORM."
                  ]}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">N° de Table</th>
                    <th className="py-2.5 px-3">Nom & Prénom</th>
                    <th className="py-2.5 px-3">Centre d'Examen</th>
                    <th className="py-2.5 px-3">Série / Option</th>
                    <th className="py-2.5 px-3">Moyenne</th>
                    <th className="py-2.5 px-3">Décision Jury</th>
                    <th className="py-2.5 px-3 text-right">Attestation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {candidatsList.map(cand => (
                    <tr key={cand.numTable} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{cand.numTable}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{cand.nom} {cand.prenom}</td>
                      <td className="py-2.5 px-3 text-slate-600">{cand.centre}</td>
                      <td className="py-2.5 px-3">{cand.serie}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{cand.moyenne}</td>
                      <td className="py-2.5 px-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          cand.decision === 'ADMIS' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {cand.decision} ({cand.mention})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => handleGenerateAttestation(cand)}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded font-semibold text-[11px] inline-flex items-center gap-1"
                        >
                          <FileCheck className="w-3 h-3" />
                          Générer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal / Preview de l'attestation officielle de réussite */}
          {selectedResultDoc && (
            <div className="bg-white rounded-xl border-2 border-emerald-600 p-6 shadow-lg space-y-4">
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-[10px] font-mono uppercase bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded font-bold">
                    Document Officiel Certifié DEC/OS N° 10 (Titre V.7)
                  </span>
                  <h4 className="text-base font-bold text-slate-900 mt-1">
                    Attestation Provisoire de Réussite au {examensData.find(e => e.code === selectedExamen)?.nom}
                  </h4>
                </div>
                <button 
                  onClick={() => setSelectedResultDoc(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-bold"
                >
                  Fermer Aperçu
                </button>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-2">
                <p>Le Ministre de l'Éducation Nationale certifie que le candidat :</p>
                <div className="grid grid-cols-2 gap-2 text-slate-800 font-semibold bg-white p-3 rounded border border-slate-200">
                  <div>Nom & Prénom : <strong className="text-slate-900">{selectedResultDoc.nom} {selectedResultDoc.prenom}</strong></div>
                  <div>N° de Table : <strong className="font-mono text-slate-900">{selectedResultDoc.numTable}</strong></div>
                  <div>Série : <strong>{selectedResultDoc.serie}</strong></div>
                  <div>Moyenne Obtenue : <strong className="text-emerald-700">{selectedResultDoc.moyenne} (Mention {selectedResultDoc.mention})</strong></div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <div className="w-12 h-12 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center rounded">
                    <QrCode className="w-9 h-9 text-slate-900 dark:text-white" />
                  </div>
                  <div className="text-[10px] font-mono text-slate-500">
                    <div>Authentification Sécurisée SIGEA</div>
                    <div>Token: {selectedResultDoc.qrToken}</div>
                  </div>
                </div>

                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimer Attestation Officielle
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: JURYS ET SURVEILLANCE */}
      {activeTab === 'JURYS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Arrêtés de Constitution des Jurys d'Examen (Titre V.7 N° 5 & Titre VII.16)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jurysList.map((j, idx) => (
              <div key={idx} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                  <span>{j.centre}</span>
                  <span className="text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-mono">
                    {j.statutJury}
                  </span>
                </div>
                <div><strong>Président du Jury :</strong> {j.president}</div>
                <div><strong>Vice-Président :</strong> {j.vicePresident}</div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-slate-600 font-mono text-[11px]">
                  <span>Surveillants: {j.surveillantsAffectes}</span>
                  <span>Correcteurs: {j.correcteursAffectes}</span>
                  <span>Salles: {j.salles}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
