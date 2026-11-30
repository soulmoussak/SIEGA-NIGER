import React, { useState, useMemo } from 'react';
import { 
  GraduationCap, 
  Users, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  FileText, 
  Download, 
  Printer, 
  ArrowRightLeft, 
  UserMinus, 
  UserCheck, 
  Search,
  Lock,
  Unlock,
  CalendarCheck,
  Key,
  Award,
  AlertTriangle
} from 'lucide-react';
import { Eleve, Classe, SIGEAUser, DataRecordOwnership } from '../../types/sigea';
import { ELEVES_REF, CLASSES_REF } from '../../data/masterData';
import { AuditLogger } from '../../services/auditLogger';
import { OfflineSyncService } from '../../services/offlineSync';
import { DocumentExportService } from '../../services/documentExport';
import { DelegationEngine, VerificationDroitResult } from '../../services/delegationEngine';
import { DataQualityEngine, RapportQualiteDonnee } from '../../services/dataQualityEngine';
import { DeduplicationEngine } from '../../services/deduplicationEngine';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { RecordOwnershipBanner } from '../common/RecordOwnershipBanner';
import { DataQualityBarometer } from '../common/DataQualityBarometer';
import { MinisterialExportButton } from '../common/MinisterialExportButton';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleAffectationElevesProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  activeSubModule?: string;
}

export const ModuleAffectationEleves: React.FC<ModuleAffectationElevesProps> = ({ 
  currentUser,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal,
  activeSubModule
}) => {
  const [eleves, setEleves] = useState<Eleve[]>(ELEVES_REF);
  const [classes] = useState<Classe[]>(CLASSES_REF);
  const [activeTab, setActiveTab] = useState<'LISTE' | 'APPEL' | 'EVALUATIONS'>('LISTE');
  const [paternityAlert, setPaternityAlert] = useState<string | null>(null);

  // Filtrage strict selon la règle 1.9 : un enseignant ne voit QUE ses classes affectées
  const isEnseignant = currentUser.role === 'ROLE_ENSEIGNANT';
  
  const accessibleClasses = classes.filter(cls => {
    if (isEnseignant) {
      return cls.enseignantPrincipalMatricule === currentUser.matricule;
    }
    // Les directeurs et administrateurs voient les classes de leur établissement
    return true;
  });

  const [selectedClasseId, setSelectedClasseId] = useState<string>(
    accessibleClasses.length > 0 ? accessibleClasses[0].id : 'CLS-CM2-B'
  );

  const selectedClasse = classes.find(c => c.id === selectedClasseId);

  // Élèves de la classe active
  const currentClasseEleves = eleves.filter(e => e.classeId === selectedClasseId);

  // Paternité souveraine de la classe et du registre de scolarité
  const classeOwnership: DataRecordOwnership = useMemo(() => {
    const isOwner = selectedClasse?.enseignantPrincipalMatricule === currentUser.matricule;
    return {
      createurId: isOwner ? currentUser.id : 'USER-004',
      createurNom: isOwner ? `${currentUser.prenom} ${currentUser.nom}` : (selectedClasse?.enseignantPrincipalNom || 'Aïssata Garba'),
      createurRole: isOwner ? currentUser.role : 'ROLE_ETAB_DIR_PRIMAIRE',
      dateCreation: '2026-09-01T07:00:00Z',
      empreinteWormSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
    };
  }, [selectedClasse, currentUser]);

  // Vérification des droits pour la classe (créateur direct ou délégation SCOLARITE)
  const droitScolarite: VerificationDroitResult = useMemo(() => {
    return DelegationEngine.verifierDroitModification(
      currentUser,
      classeOwnership,
      'SCOLARITE',
      'MODIFICATION'
    );
  }, [currentUser, classeOwnership]);

  // Score de qualité de données des élèves de la classe
  const scolariteQualityReport: RapportQualiteDonnee = useMemo(() => {
    return DataQualityEngine.evaluerQualiteGenerique([
      { nom: 'effectifClasse', valeur: currentClasseEleves.length > 0 ? currentClasseEleves.length : '', requis: true, label: 'Élèves inscrits dans le registre' },
      { nom: 'ineComplets', valeur: currentClasseEleves.every(e => e.idEleveNational.startsWith('NER-')) ? 'CONFORME' : '', requis: true, label: 'Identifiants Nationaux (INE) conformes' },
      { nom: 'tuteursDeclares', valeur: currentClasseEleves.every(e => e.nomTuteur && e.nomTuteur.length >= 3) ? 'CONFORME' : '', requis: true, label: 'Filiation et tuteurs légaux' },
      { nom: 'contactsDisponibles', valeur: currentClasseEleves.some(e => e.contactTuteur) ? 'CONFORME' : '', requis: true, label: 'Contacts d\'urgence des parents' }
    ], 'TJ-LOI-98-12');
  }, [currentClasseEleves]);

  // État de l'appel journalier (Présence / Absence)
  const [attendance, setAttendance] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'RETARD' | 'JUSTIFIE'>>(() => {
    const map: Record<string, any> = {};
    ELEVES_REF.forEach(e => { map[e.id] = 'PRESENT'; });
    return map;
  });

  const [attendanceSaved, setAttendanceSaved] = useState(false);
  const [anomalyReported, setAnomalyReported] = useState(false);
  const [transferFeedback, setTransferFeedback] = useState<string | null>(null);

  // Action : Appel Journalier (FORM_ETAB_09 / Titre III.58)
  const handleSaveAttendance = async () => {
    // Vérification de la Paternité / Délégation
    if (!droitScolarite.autorise) {
      setPaternityAlert(droitScolarite.message);
      return;
    }

    setPaternityAlert(null);
    setAttendanceSaved(true);
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'SAISIE_APPEL_JOURNALIER_OFFICIEL',
      entite: 'REF_LISTE_ELEVES',
      entiteId: selectedClasseId,
      baseLegaleConcernee: 'TJ-LOI-98-12',
      donneesApres: JSON.stringify({
        attendance,
        parDelegation: droitScolarite.typeDroit === 'DELEGATAIRE_HABILITE',
        delegationId: droitScolarite.delegationActive?.id
      }),
      statut: 'SUCCES'
    });

    OfflineSyncService.addMutation({
      type: 'APPEL_JOURNALIER',
      entite: 'REF_LISTE_ELEVES',
      payload: {
        classeId: selectedClasseId,
        date: new Date().toISOString(),
        attendance,
        delegation: droitScolarite.delegationActive?.id
      }
    });

    setTimeout(() => setAttendanceSaved(false), 3000);
  };

  // Simulation de la règle 1.9.4 : Impact d'un transfert ou abandon en temps réel
  const handleSimulateTransfert = async (eleveId: string) => {
    if (!droitScolarite.autorise) {
      setPaternityAlert(droitScolarite.message);
      return;
    }

    setPaternityAlert(null);
    const updated = eleves.map(elv => {
      if (elv.id === eleveId) {
        return {
          ...elv,
          statut: 'TRANSFERE' as const,
          derniereMiseAJour: new Date().toISOString()
        };
      }
      return elv;
    });

    setEleves(updated);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'WORKFLOW_TRANSFERT_IMPACT_LISTE_OFFICIELLE',
      entite: 'REF_ELEVE',
      entiteId: eleveId,
      baseLegaleConcernee: 'TJ-LOI-98-12',
      statut: 'SUCCES'
    });

    setTransferFeedback("Impact en temps réel (Art. 1.9.4): L'élève a été transféré. Sa radiation de la liste de la classe actuelle est répercutée immédiatement.");
    setTimeout(() => setTransferFeedback(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Feedback Transfert Réussi */}
      {transferFeedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            <span className="text-xs font-bold">{transferFeedback}</span>
          </div>
          <button onClick={() => setTransferFeedback(null)} className="text-emerald-800 hover:text-emerald-950 font-bold text-xs">
            Fermer
          </button>
        </div>
      )}

      {/* 1. Barre d'Interconnexion des Modules & Acteurs */}
      <ModuleInterconnectionBar
        currentModuleId="AFFECTATION_ELEVES"
        currentUser={currentUser}
        activeSubMenuLabel={activeSubModule}
        onNavigateToModule={onNavigateToModule}
        onOpenInterconnectionModal={onOpenInterconnectionModal}
        onOpenDelegationModal={onOpenDelegationModal}
      />

      {/* Alerte Paternité Souveraine si tentative de modification sans droit */}
      {paternityAlert && (
        <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-200 rounded-lg text-amber-900 mt-0.5">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-800">
                Paternité Souveraine Protégée · Titre II & VIII CCT
              </div>
              <div className="text-xs font-bold mt-0.5">
                {paternityAlert}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenDelegationModal && (
              <button
                type="button"
                onClick={onOpenDelegationModal}
                className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" />
                Vérifier / Demander Délégation
              </button>
            )}
            <button
              type="button"
              onClick={() => setPaternityAlert(null)}
              className="p-1.5 text-amber-800 hover:bg-amber-200 rounded-lg text-xs transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Bannière de Paternité Souveraine du Registre de Classe */}
      <RecordOwnershipBanner
        ownership={classeOwnership}
        currentUser={currentUser}
        perimetre="SCOLARITE"
        onOpenDelegationModal={onOpenDelegationModal}
      />

      {/* Baromètre de Qualité des Données de la Classe */}
      <DataQualityBarometer
        rapport={scolariteQualityReport}
        titre={`Indice de Qualité des Données de Scolarité · ${selectedClasse?.nom || 'Classe'}`}
        compact={false}
      />

      {/* Header Règle 1.9 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Règle Fondamentale Art. 1.9
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Liste Officielle et Dynamique des Élèves par Classe
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Listes Officielles & Suivi Pédagogique Quotidien
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Chaque enseignant dispose de la liste officielle, unique et à jour des élèves de ses classes affectées. Mise à jour automatique en temps réel selon les workflows d'inscription, transfert et abandon.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                const sheetData = currentClasseEleves.map(e => ({
                  'Identifiant Unique MDM': e.idEleveNational,
                  'Nom': e.nom,
                  'Prénom': e.prenom,
                  'Sexe': e.genre,
                  'Date de Naissance': e.dateNaissance,
                  'Lieu de Naissance': e.lieuNaissance,
                  'Statut Inscription': e.statut,
                  'Classe': selectedClasse?.nom || ''
                }));
                DocumentExportService.exportToExcel(`SIGEA_Liste_Eleves_${selectedClasseId}.xlsx`, [
                  { sheetName: 'Liste Officielle', data: sheetData }
                ]);
              }}
              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              Exporter Excel
            </button>
            <button
              onClick={() => {
                DocumentExportService.exportToPdf({
                  title: `Liste Officielle des Élèves · ${selectedClasse?.nom || selectedClasseId}`,
                  subtitle: `Année Scolaire 2026-2027 · Règle CCT 1.9 (Liste Unique par Enseignant)`,
                  referenceCode: `CLS-${selectedClasseId}`,
                  authorName: `${currentUser.prenom} ${currentUser.nom}`,
                  authorRole: currentUser.role,
                  legalBase: 'Arrêté 0116/MEN/SG/DL · Règle CCT 1.9',
                  metrics: [
                    { label: 'Effectif Total', value: currentClasseEleves.length, sublabel: 'Élèves inscrits' },
                    { label: 'Filles', value: currentClasseEleves.filter(e => e.genre === 'F').length, sublabel: 'Parité calculée' },
                    { label: 'Garçons', value: currentClasseEleves.filter(e => e.genre === 'M').length, sublabel: 'Effectif masculin' }
                  ],
                  tables: [
                    {
                      title: 'Élèves Régulièrement Affectés (Article 1.9 CCT)',
                      columns: [
                        { header: 'ID National', key: 'idEleveNational', width: 1.5 },
                        { header: 'Nom', key: 'nom', width: 1.5 },
                        { header: 'Prénom', key: 'prenom', width: 1.5 },
                        { header: 'Sexe', key: 'genre', width: 0.8 },
                        { header: 'Né(e) le', key: 'dateNaissance', width: 1.2 },
                        { header: 'Statut', key: 'statut', width: 1.2 }
                      ],
                      data: currentClasseEleves
                    }
                  ],
                  filename: `SIGEA_Liste_Officielle_${selectedClasseId}.pdf`
                });
              }}
              className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5" />
              PDF Officiel
            </button>
          </div>
        </div>

        {/* Sélecteur de Classe avec contrôle strict des permissions */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-600">Classe Affectée :</span>
            <select
              value={selectedClasseId}
              onChange={(e) => setSelectedClasseId(e.target.value)}
              className="bg-slate-50 font-bold text-slate-900 border border-slate-300 rounded-md p-1.5 focus:ring-2 focus:ring-emerald-600"
            >
              {accessibleClasses.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.nom} ({cls.cycle} - Effectif: {cls.effectifActuel}/{cls.capaciteMax})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {isEnseignant ? (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                <Lock className="w-3 h-3 text-emerald-600" />
                Accès restreint à votre classe officielle (Art. 1.9.3)
              </span>
            ) : (
              <span className="text-[11px] text-slate-500 font-medium">
                Vue de supervision administrative
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab('LISTE')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'LISTE'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Liste Officielle ({currentClasseEleves.length} élèves)
        </button>

        <button
          onClick={() => setActiveTab('APPEL')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 ${
            activeTab === 'APPEL'
              ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
          Appel Journalier Officiel (FORM_ETAB_09)
        </button>
      </div>

      {/* TAB 1: LISTE OFFICIELLE DES ELEVES */}
      {activeTab === 'LISTE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Registre Nominal des Élèves de {selectedClasse?.nom}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Année Scolaire 2026-2027 · Titulaire : {selectedClasse?.enseignantPrincipalNom}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <MinisterialExportButton
                title={`Registre d'Affectation des Élèves - Classe : ${selectedClasse?.nom}`}
                subtitle={`Année 2026-2027 · Titulaire : ${selectedClasse?.enseignantPrincipalNom} · Niveau : ${selectedClasse?.niveau}`}
                category="REGISTRE SCOLAIRE OFFICIEL"
                legalBase="Loi N° 98-12 d'Orientation du Système Éducatif Nigérien"
                themeColor="BLEU"
                buttonLabel="Exporter PDF Classe"
                variant="outline"
                filename={`AFFECTATION_ELEVES_${selectedClasse?.nom.replace(/[^a-zA-Z0-9]/g, '_')}`}
                columns={[
                  { header: "MATRICULE DGE", key: "matriculeNational", width: 1.4 },
                  { header: "NOM & PRÉNOM", key: "nomPrenom", width: 2.2, format: (_v, r) => `${r.nom} ${r.prenom}` },
                  { header: "DATE NAISSANCE", key: "dateNaissance", width: 1.2 },
                  { header: "LIEU NAISSANCE", key: "lieuNaissance", width: 1.4 },
                  { header: "GENRE", key: "sexe", width: 0.8, align: "center" },
                  { header: "TUTEUR & CONTACT", key: "tuteur", width: 2, format: (_v, r) => `${r.nomTuteur} (${r.contactTuteur})` },
                  { header: "STATUT", key: "statut", width: 1 }
                ]}
                data={currentClasseEleves}
                metrics={[
                  { label: "Total Inscrits", value: currentClasseEleves.length },
                  { label: "Filles", value: currentClasseEleves.filter(e => e.genre === 'F').length },
                  { label: "Garçons", value: currentClasseEleves.filter(e => e.genre === 'M').length }
                ]}
                notes={[
                  "Registre nominal certifié par la direction de l'établissement sous le contrôle de la DGE.",
                  "Empreinte SHA-256 certifiée pour l'intégrité du cursus scolaire."
                ]}
              />

              {/* Signalement anomalie (Art. 1.9.8) */}
              <button
                onClick={() => {
                  setAnomalyReported(true);
                  setTimeout(() => setAnomalyReported(false), 3000);
                }}
                className="text-xs text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                {anomalyReported ? 'Anomalie signalée !' : 'Signaler anomalie (FORM_37)'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Identifiant National (DGE)</th>
                  <th className="py-2.5 px-3">Nom & Prénom</th>
                  <th className="py-2.5 px-3">Date & Lieu Naissance</th>
                  <th className="py-2.5 px-3">Genre</th>
                  <th className="py-2.5 px-3">Tuteur Légal & Contact</th>
                  <th className="py-2.5 px-3">Statut Système</th>
                  <th className="py-2.5 px-3 text-right">Actions Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {currentClasseEleves.map((eleve) => (
                  <tr key={eleve.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {eleve.idEleveNational}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {eleve.nom} {eleve.prenom}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {eleve.dateNaissance} ({eleve.lieuNaissance})
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        eleve.genre === 'F' ? 'bg-pink-100 text-pink-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {eleve.genre === 'F' ? 'Fille' : 'Garçon'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      <div>{eleve.nomTuteur}</div>
                      <div className="text-[10px] font-mono text-slate-400">{eleve.contactTuteur}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        eleve.statut === 'INSCRIT' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {eleve.statut}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {eleve.statut === 'INSCRIT' ? (
                        <button
                          onClick={() => handleSimulateTransfert(eleve.id)}
                          title="Simuler un transfert vers un autre établissement"
                          className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold inline-flex items-center gap-1"
                        >
                          <ArrowRightLeft className="w-3 h-3" /> Transférer
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-medium">Transféré</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: APPEL JOURNALIER OFFICIEL */}
      {activeTab === 'APPEL' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Feuille d'Appel Journalière — {selectedClasse?.nom}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Date : {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>

            <button
              onClick={handleSaveAttendance}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {attendanceSaved ? 'Appel Enregistré et Journalisé !' : 'Valider l\'Appel (FORM_ETAB_09)'}
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {currentClasseEleves.map(elv => (
              <div key={elv.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-900">{elv.nom} {elv.prenom}</span>
                  <span className="text-[11px] text-slate-500 font-mono ml-2">({elv.idEleveNational})</span>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  {(['PRESENT', 'ABSENT', 'RETARD', 'JUSTIFIE'] as const).map(status => (
                    <button
                      key={status}
                      onClick={() => setAttendance(prev => ({ ...prev, [elv.id]: status }))}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                        attendance[elv.id] === status
                          ? status === 'PRESENT'
                            ? 'bg-emerald-600 text-white'
                            : status === 'ABSENT'
                            ? 'bg-red-600 text-white'
                            : status === 'RETARD'
                            ? 'bg-amber-500 text-white'
                            : 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {status === 'PRESENT' && 'Présent'}
                      {status === 'ABSENT' && 'Absent'}
                      {status === 'RETARD' && 'Retard'}
                      {status === 'JUSTIFIE' && 'Justifié'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
