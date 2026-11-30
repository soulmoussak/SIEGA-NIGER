import React, { useState, useMemo, useEffect } from 'react';
import { 
  UserCog, 
  Award, 
  BookOpen, 
  CheckCircle2, 
  Star, 
  FileText, 
  Calendar, 
  PlusCircle,
  FileCheck2,
  Users,
  ShieldCheck,
  Lock,
  Unlock,
  Key,
  AlertTriangle
} from 'lucide-react';
import { SIGEAUser, DataRecordOwnership } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { DelegationEngine, VerificationDroitResult } from '../../services/delegationEngine';
import { DataQualityEngine, RapportQualiteDonnee } from '../../services/dataQualityEngine';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { RecordOwnershipBanner } from '../common/RecordOwnershipBanner';
import { DataQualityBarometer } from '../common/DataQualityBarometer';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleInspectionPedagogieProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  activeSubModule?: string;
}

export const ModuleInspectionPedagogie: React.FC<ModuleInspectionPedagogieProps> = ({ 
  currentUser,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal,
  activeSubModule
}) => {
  const [activeTab, setActiveTab] = useState<'INSPECTIONS' | 'CAPED' | 'NOUVELLE_INSPECTION'>('INSPECTIONS');
  const [paternityAlert, setPaternityAlert] = useState<string | null>(null);
  const [toastFeedback, setToastFeedback] = useState<string | null>(null);

  // Synchronisation avec le sous-menu cliqué dans la barre latérale
  useEffect(() => {
    if (activeSubModule === 'insp_new') {
      setActiveTab('NOUVELLE_INSPECTION');
    } else if (activeSubModule === 'insp_caped') {
      setActiveTab('CAPED');
    } else if (activeSubModule === 'insp_list') {
      setActiveTab('INSPECTIONS');
    }
  }, [activeSubModule]);

  // Grille de notation FORM_ICEP_01
  const [inspectionForm, setInspectionForm] = useState({
    enseignantNom: 'Mme Fatima Amadou',
    matricule: 'ENS-78901',
    etablissement: 'École Primaire Château 1',
    classeVisitee: 'CP Section A',
    discipline: 'Lecture - Décodage syllabique',
    notePreparation: 4,
    notePeda: 4,
    noteClimat: 5,
    noteEvaluation: 4,
    pointsForts: 'Excellente interaction avec les élèves, usage pertinent des matériels didactiques locaux en langue Hausa/Français.',
    pointsFaibles: 'Gestion du rythme un peu rapide pour 3 élèves en difficulté de pré-lecture.',
    recommandations: 'Mettre en place des binômes de remédiation et alterner les phases d\'écriture sur ardoise.',
    visaTactile: true
  });

  const [inspectionsSaved, setInspectionsSaved] = useState(false);

  // Paternité de l'inspection en cours de rédaction
  const currentFormOwnership: DataRecordOwnership = useMemo(() => ({
    createurId: currentUser.id,
    createurNom: `${currentUser.prenom} ${currentUser.nom}`,
    createurRole: currentUser.role,
    dateCreation: new Date().toISOString(),
    empreinteWormSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  }), [currentUser]);

  // Vérification de la délégation DREN -> ICEP (délégation DEL-2026-002 dans DelegationEngine)
  const droitValidationDREN: VerificationDroitResult = useMemo(() => {
    return DelegationEngine.verifierDroitModification(
      currentUser,
      {
        createurId: 'USER-003', // DREN Maradi (mandant supérieur)
        createurNom: 'Ibrahim Moussa',
        createurRole: 'ROLE_DREN',
        dateCreation: '2026-09-15T10:00:00Z'
      },
      'INSPECTIONS',
      'VALIDATION'
    );
  }, [currentUser]);

  // Évaluation de la qualité de la fiche d'inspection en direct
  const inspectionQualityReport: RapportQualiteDonnee = useMemo(() => {
    return DataQualityEngine.evaluerQualiteGenerique([
      { nom: 'enseignantNom', valeur: inspectionForm.enseignantNom, requis: true, label: 'Nom de l\'enseignant inspecté' },
      { nom: 'matricule', valeur: inspectionForm.matricule, requis: true, regex: /^[A-Z]{2,4}-[0-9]{4,6}$/, label: 'Matricule Fonction Publique' },
      { nom: 'discipline', valeur: inspectionForm.discipline, requis: true, label: 'Discipline observée' },
      { nom: 'pointsForts', valeur: inspectionForm.pointsForts.length >= 20 ? inspectionForm.pointsForts : '', requis: true, label: 'Analyse détaillée des points forts' },
      { nom: 'recommandations', valeur: inspectionForm.recommandations.length >= 15 ? inspectionForm.recommandations : '', requis: true, label: 'Conseils et remédiations pédagogiques' },
      { nom: 'visaTactile', valeur: inspectionForm.visaTactile ? 'OUI' : '', requis: true, label: 'Visa numérique de conformité' }
    ], 'TJ-ARRETE-0117');
  }, [inspectionForm]);

  const pastInspections = [
    {
      id: 'INSP-2026-0042',
      enseignant: 'M. Harouna Souley',
      etablissement: 'École Primaire Château 1',
      classe: 'CM2 Section B',
      date: '2026-09-18',
      noteGlobale: '17.5 / 20',
      mention: 'Très Bon',
      inspecteur: 'Mme Mariama Moussa (ICEP Niamey Nord)'
    },
    {
      id: 'INSP-2026-0038',
      enseignant: 'M. Ali Moussa',
      etablissement: 'CEG Gamkalley',
      classe: '3ème 1',
      date: '2026-09-10',
      noteGlobale: '16.0 / 20',
      mention: 'Bien',
      inspecteur: 'M. Ousseini H. (IESG Niamey 4)'
    }
  ];

  const capedSessions = [
    {
      id: 'CAPED-2026-01',
      secteur: 'Secteur Pédagogique Niamey Nord 2',
      theme: 'Didactique du calcul mental et nouvelles approches par compétences',
      date: '2026-10-04',
      lieu: 'EP Château 1',
      participantsPrevue: 24,
      statut: 'PROGRAMME'
    },
    {
      id: 'CAPED-2026-02',
      secteur: 'Secteur Pédagogique Kollo Centre',
      theme: 'Pratique de la remédiation en classes à effectifs pléthoriques',
      date: '2026-10-12',
      lieu: 'EP Kollo 1',
      participantsPrevue: 30,
      statut: 'PROGRAMME'
    }
  ];

  const handleSaveInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    setInspectionsSaved(true);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ENREGISTREMENT_BULLETIN_INSPECTION_NUMERIQUE',
      entite: 'REF_ENSEIGNANT',
      entiteId: inspectionForm.matricule,
      baseLegaleConcernee: 'TJ-ARRETE-0117',
      donneesApres: JSON.stringify(inspectionForm),
      statut: 'SUCCES'
    });

    setTimeout(() => {
      setInspectionsSaved(false);
      setActiveTab('INSPECTIONS');
    }, 2000);
  };

  const totalNote = (inspectionForm.notePreparation + inspectionForm.notePeda + inspectionForm.noteClimat + inspectionForm.noteEvaluation);

  return (
    <div className="space-y-6">
      {/* 1. Barre d'Interconnexion des Modules & Acteurs */}
      <ModuleInterconnectionBar
        currentModuleId="INSPECTION"
        currentUser={currentUser}
        activeSubMenuLabel={activeSubModule}
        onNavigateToModule={onNavigateToModule}
        onOpenInterconnectionModal={onOpenInterconnectionModal}
        onOpenDelegationModal={onOpenDelegationModal}
      />

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Arrêté 0117 · Articles 10-18
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Inspections Pédagogiques, CAPED & Visites de Classe
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Encadrement Pédagogique & Évaluation des Enseignements
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Carnet d'inspection numérique, bulletin avec grille de notation normalisée, suivi des compétences et dynamisation des Cellules d'Animation Pédagogique (CAPED).
            </p>
          </div>

          <button
            onClick={() => setActiveTab('NOUVELLE_INSPECTION')}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Nouveau Bulletin d'Inspection (FORM_ICEP_01)
          </button>
        </div>
      </div>

      {/* Toast Feedback */}
      {toastFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-900 text-white text-xs font-bold flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastFeedback}</span>
          </div>
          <button onClick={() => setToastFeedback(null)} className="text-white hover:text-slate-200">
            ✕
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab('INSPECTIONS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'INSPECTIONS'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          Bulletins d'Inspection Réalisés
        </button>

        <button
          onClick={() => setActiveTab('CAPED')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'CAPED'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Animation des CAPED ({capedSessions.length})
        </button>

        <button
          onClick={() => setActiveTab('NOUVELLE_INSPECTION')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'NOUVELLE_INSPECTION'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          Saisie Bulletin FORM_ICEP_01
        </button>
      </div>

      {/* TAB 1: HISTORIQUE INSPECTIONS */}
      {activeTab === 'INSPECTIONS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Dernières Inspections Pédagogiques Validées
          </h3>

          <div className="space-y-3">
            {pastInspections.map(insp => (
              <div key={insp.id} className="rounded-lg border border-slate-200 hover:bg-slate-50/70 transition-all overflow-hidden">
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        {insp.id}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{insp.enseignant}</span>
                      <span className="text-[11px] text-slate-500">({insp.classe} · {insp.etablissement})</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Inspecteur : {insp.inspecteur} · Date: {insp.date}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-emerald-700">{insp.noteGlobale}</div>
                      <div className="text-[10px] font-bold text-slate-600">{insp.mention}</div>
                    </div>
                    <button 
                      onClick={() => {
                        setToastFeedback(`Consultation du bulletin d'inspection officiel certifié ${insp.id}`);
                        setTimeout(() => setToastFeedback(null), 3500);
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium cursor-pointer"
                    >
                      Consulter
                    </button>
                  </div>
                </div>

                {/* Statut de Gouvernance & Paternité */}
                <div className="px-4 pb-3 pt-0">
                  <RecordOwnershipBanner
                    ownership={{
                      createurId: 'USER-006',
                      createurNom: insp.inspecteur,
                      createurRole: 'ROLE_ICEP',
                      dateCreation: `${insp.date}T10:00:00Z`
                    }}
                    currentUser={currentUser}
                    perimetre="INSPECTIONS"
                    compact={true}
                    onOpenDelegationModal={onOpenDelegationModal}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CAPED */}
      {activeTab === 'CAPED' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Calendrier & Travaux des Cellules d'Animation Pédagogique (CAPED)
          </h3>
          <p className="text-xs text-slate-500">
            Conformité Art. 18 Arrêté 0117 : Réunions régulières d'échanges de pratiques et formation continue entre pairs.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {capedSessions.map(caped => (
              <div key={caped.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-700">{caped.id}</span>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    {caped.statut}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900">{caped.theme}</h4>
                <div className="text-[11px] text-slate-600 space-y-0.5">
                  <div><strong>Lieu :</strong> {caped.lieu} ({caped.secteur})</div>
                  <div><strong>Date :</strong> {caped.date} · <strong>Effectif :</strong> {caped.participantsPrevue} directeurs & maîtres</div>
                </div>
                <div className="pt-2">
                  <button 
                    onClick={() => {
                      setToastFeedback(`Téléchargement de l'ordre du jour et de la feuille d'émargement de la session ${caped.id}`);
                      setTimeout(() => setToastFeedback(null), 3500);
                    }}
                    className="text-xs text-emerald-700 hover:text-emerald-800 font-bold inline-flex items-center gap-1"
                  >
                    Télécharger Convocation & Thème →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FORMULAIRE OFFICIEL FORM_ICEP_01 */}
      {activeTab === 'NOUVELLE_INSPECTION' && (
        <form onSubmit={handleSaveInspection} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
              FORM_ICEP_01 · Grille Officielle CCT
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              Bulletin d'Inspection Pédagogique Numérique
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Évaluation formative, appréciation des compétences professionnelles et signature numérique.
            </p>
          </div>

          {/* Paternité Souveraine du Bulletin */}
          <RecordOwnershipBanner
            ownership={currentFormOwnership}
            currentUser={currentUser}
            perimetre="INSPECTIONS"
            actionRequise="VALIDATION"
            onOpenDelegationModal={onOpenDelegationModal}
          />

          {/* Mention de Délégation Supérieure DREN si applicable */}
          {droitValidationDREN.delegationActive && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-blue-700 shrink-0" />
                <span>
                  Validation sous Délégation Régionale Active : <strong>{droitValidationDREN.delegationActive.id}</strong> octroyée par <strong>{droitValidationDREN.delegationActive.createurNom}</strong> ({droitValidationDREN.delegationActive.createurRole})
                </span>
              </div>
              <span className="text-[10px] bg-blue-200 text-blue-950 font-mono font-bold px-2 py-0.5 rounded">
                Délégation Conforme WORM
              </span>
            </div>
          )}

          {/* Baromètre de Qualité de Données de l'Inspection */}
          <DataQualityBarometer
            rapport={inspectionQualityReport}
            titre="Indice de Complétude & Qualité du Bulletin d'Inspection"
            compact={false}
          />

          {inspectionsSaved && (
            <div className="p-3 bg-emerald-100 text-emerald-900 rounded-lg text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Bulletin d'inspection enregistré avec succès et transmis à la DDEN et au dossier de l'agent.</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Enseignant Inspecté</label>
              <input 
                type="text" 
                value={inspectionForm.enseignantNom} 
                onChange={(e) => setInspectionForm({ ...inspectionForm, enseignantNom: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded" 
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Matricule</label>
              <input 
                type="text" 
                value={inspectionForm.matricule} 
                onChange={(e) => setInspectionForm({ ...inspectionForm, matricule: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded font-mono" 
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Classe & Discipline</label>
              <input 
                type="text" 
                value={`${inspectionForm.classeVisitee} - ${inspectionForm.discipline}`} 
                onChange={(e) => setInspectionForm({ ...inspectionForm, discipline: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded" 
              />
            </div>
          </div>

          {/* Grille de Notation (4 x 5 points = 20 points) */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Barème d'Évaluation (Total : {totalNote} / 20)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-2 bg-white rounded border border-slate-200">
                <span className="text-slate-600 block mb-1">1. Préparation écrite & Fiche :</span>
                <select 
                  value={inspectionForm.notePreparation}
                  onChange={(e) => setInspectionForm({ ...inspectionForm, notePreparation: Number(e.target.value) })}
                  className="w-full p-1 border border-slate-300 rounded font-bold text-slate-900"
                >
                  <option value={5}>5/5 - Remarquable</option>
                  <option value={4}>4/5 - Très bien</option>
                  <option value={3}>3/5 - Satisfaisant</option>
                  <option value={2}>2/5 - À améliorer</option>
                  <option value={1}>1/5 - Insuffisant</option>
                </select>
              </div>

              <div className="p-2 bg-white rounded border border-slate-200">
                <span className="text-slate-600 block mb-1">2. Pédagogie active & Démarche :</span>
                <select 
                  value={inspectionForm.notePeda}
                  onChange={(e) => setInspectionForm({ ...inspectionForm, notePeda: Number(e.target.value) })}
                  className="w-full p-1 border border-slate-300 rounded font-bold text-slate-900"
                >
                  <option value={5}>5/5 - Remarquable</option>
                  <option value={4}>4/5 - Très bien</option>
                  <option value={3}>3/5 - Satisfaisant</option>
                  <option value={2}>2/5 - À améliorer</option>
                  <option value={1}>1/5 - Insuffisant</option>
                </select>
              </div>

              <div className="p-2 bg-white rounded border border-slate-200">
                <span className="text-slate-600 block mb-1">3. Climat de classe & Discipline :</span>
                <select 
                  value={inspectionForm.noteClimat}
                  onChange={(e) => setInspectionForm({ ...inspectionForm, noteClimat: Number(e.target.value) })}
                  className="w-full p-1 border border-slate-300 rounded font-bold text-slate-900"
                >
                  <option value={5}>5/5 - Remarquable</option>
                  <option value={4}>4/5 - Très bien</option>
                  <option value={3}>3/5 - Satisfaisant</option>
                  <option value={2}>2/5 - À améliorer</option>
                  <option value={1}>1/5 - Insuffisant</option>
                </select>
              </div>

              <div className="p-2 bg-white rounded border border-slate-200">
                <span className="text-slate-600 block mb-1">4. Évaluation formative :</span>
                <select 
                  value={inspectionForm.noteEvaluation}
                  onChange={(e) => setInspectionForm({ ...inspectionForm, noteEvaluation: Number(e.target.value) })}
                  className="w-full p-1 border border-slate-300 rounded font-bold text-slate-900"
                >
                  <option value={5}>5/5 - Remarquable</option>
                  <option value={4}>4/5 - Très bien</option>
                  <option value={3}>3/5 - Satisfaisant</option>
                  <option value={2}>2/5 - À améliorer</option>
                  <option value={1}>1/5 - Insuffisant</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Points Forts Constatés</label>
              <textarea 
                rows={3} 
                value={inspectionForm.pointsForts}
                onChange={(e) => setInspectionForm({ ...inspectionForm, pointsForts: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded" 
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Recommandations Pédagogiques Impératives</label>
              <textarea 
                rows={3} 
                value={inspectionForm.recommandations}
                onChange={(e) => setInspectionForm({ ...inspectionForm, recommandations: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded" 
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Base légale : Arrêté n°0117/MEN/SG/DL du 25 août 2021
            </span>

            <button
              type="submit"
              className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Signer et Diffuser le Bulletin
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
