/**
 * SIGEA-MEN Niger V5.0 - Fiche de Transfert Structurée Action Sociale & Santé Publique
 * Interface dédiée permettant aux agents du MEN de rediriger officiellement les élèves
 * vulnérables vers les services compétents de l'Action Sociale (MASPFPE) et de la Santé (MSP).
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  HeartHandshake,
  Stethoscope,
  Send,
  FileDown,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  Clock,
  Lock
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  InterministerialReferralRecord,
  RefugeePdiStudentRecord,
  StatutReferencement
} from '../../../data/nigerTerritorialCrisisReferralData';
import { EsuReferralStorageService } from '../../../services/esuReferralStorageService';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { SpeechDictationButton } from '../../common/SpeechDictationButton';

interface FicheTransfertSocialSanteProps {
  currentUser: SIGEAUser;
  defaultMinistry?: 'ACTION_SOCIALE_PROTECTION' | 'SANTE_PUBLIQUE_MSP';
  preselectedSchool?: string;
  preselectedRegion?: string;
  preselectedCommune?: string;
}

type TargetMinistry = 'ACTION_SOCIALE_PROTECTION' | 'SANTE_PUBLIQUE_MSP';

const SOCIAL_CRITERIA = [
  'Enfant Non Accompagné ou Séparé (ENA / ES)',
  'Risque de mariage précoce / déscolarisation forcée',
  'Signalement Violence Basée sur le Genre (VBG) / Abus',
  'Situation de handicap nécessitant appareillage',
  'Travail dangereux des enfants / Exploitation',
  'Ménage sinistré sans abri nécessitant filet social'
];

const SANTE_CRITERIA = [
  'Malnutrition aiguë dépistée (Orientation CRENI / CRENAS)',
  'Traumatisme psychologique sévère post-conflit / attaque',
  'Blessure physique ou brûlure nécessitant soins CSI / Hôpital',
  'Suspicion maladie à potentiel épidémique (Méningite, Choléra, Rougeole)',
  'Pathologie chronique sans traitement (Drépanocytose, Asthme, Épilepsie)',
  'Déficience visuelle / auditive dépistée en classe'
];

const REGIONS_NIGER = ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'];

const STATUT_LABELS: Record<StatutReferencement, string> = {
  BROUILLON: 'Brouillon',
  VISE_ETAB_ICEP: 'Visé École / ICEP',
  TRANSMIS_MINISTERE: 'Transmis au Service Cible',
  PRIS_EN_CHARGE: 'Pris en Charge (Accusé OK)',
  COMPLEMENT_REQUIS: 'Complément Requis',
  CLOTURE_SUIVI: 'Clôturé'
};

export const FicheTransfertSocialSante: React.FC<FicheTransfertSocialSanteProps> = ({
  currentUser,
  defaultMinistry = 'ACTION_SOCIALE_PROTECTION',
  preselectedSchool = '',
  preselectedRegion = 'Tillabéri',
  preselectedCommune = ''
}) => {
  const [targetMinistry, setTargetMinistry] = useState<TargetMinistry>(defaultMinistry);
  const [pdiStudents, setPdiStudents] = useState<RefugeePdiStudentRecord[]>(() =>
    EsuReferralStorageService.getPdiStudents()
  );
  const [referrals, setReferrals] = useState<InterministerialReferralRecord[]>(() =>
    EsuReferralStorageService.getReferrals()
  );

  // Sélection élève existant ou saisie manuelle
  const [selectedStudentId, setSelectedStudentId] = useState<string>('MANUAL');
  const [beneficiaireNom, setBeneficiaireNom] = useState('');
  const [anonymiserIdentite, setAnonymiserIdentite] = useState(false);
  const [sexe, setSexe] = useState<'F' | 'M'>('F');
  const [age, setAge] = useState<number>(11);
  const [beneficiaireType, setBeneficiaireType] =
    useState<InterministerialReferralRecord['beneficiaireType']>('ENFANT_PDI_REFUGIE');
  const [regionOrigine, setRegionOrigine] = useState(preselectedRegion || currentUser.region || 'Tillabéri');
  const [communeOrigine, setCommuneOrigine] = useState(preselectedCommune || 'Torodi');
  const [villageOuEcoleMEN, setVillageOuEcoleMEN] = useState(
    preselectedSchool || currentUser.structureNom || 'Groupe Scolaire Makalondi 1'
  );
  const [directionCible, setDirectionCible] = useState(
    defaultMinistry === 'ACTION_SOCIALE_PROTECTION'
      ? 'Service Social Communal / Direction Régionale Protection de l\'Enfant (MASPFPE)'
      : 'CSI de Secteur / Unité CRENI-CRENAS / Hôpital de District (MSP)'
  );
  const [pointFocalRecepteur, setPointFocalRecepteur] = useState('');
  const [selectedCriteria, setSelectedCriteria] = useState<string[]>([]);
  const [motifComplement, setMotifComplement] = useState('');
  const [urgence, setUrgence] = useState<'IMMEDIATE_24H' | 'HAUTE_72H' | 'NORMALE_15J'>('IMMEDIATE_24H');
  const [consentementTuteur, setConsentementTuteur] = useState(true);
  const [tuteurContact, setTuteurContact] = useState('');
  const [observationsSuivi, setObservationsSuivi] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastCreated, setLastCreated] = useState<InterministerialReferralRecord | null>(null);

  useEffect(() => {
    const sync = () => {
      setPdiStudents(EsuReferralStorageService.getPdiStudents());
      setReferrals(EsuReferralStorageService.getReferrals());
    };
    window.addEventListener('sigea:esu_data_updated', sync);
    return () => window.removeEventListener('sigea:esu_data_updated', sync);
  }, []);

  const handleMinistrySwitch = (min: TargetMinistry) => {
    setTargetMinistry(min);
    setSelectedCriteria([]);
    setDirectionCible(
      min === 'ACTION_SOCIALE_PROTECTION'
        ? `Direction Régionale Protection de l'Enfant ${regionOrigine} (MASPFPE)`
        : `CSI / Hôpital de District Sanitaire ${communeOrigine || regionOrigine} (MSP)`
    );
  };

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudentId(studentId);
    if (studentId === 'MANUAL') return;
    const st = pdiStudents.find(s => s.id === studentId);
    if (!st) return;
    setBeneficiaireNom(`${st.nomComplet} (${st.nimProvisoire})`);
    setSexe(st.sexe);
    setAge(st.age);
    setRegionOrigine(st.regionAccueil);
    setCommuneOrigine(st.communeAccueil);
    setVillageOuEcoleMEN(st.etablissementAccueil);
    setTuteurContact(`${st.tuteurLegal} · ${st.telephoneTuteur}`);
    if (st.handicapOuVulnerabilite && st.handicapOuVulnerabilite !== 'Aucune') {
      setMotifComplement(st.handicapOuVulnerabilite);
    }
  };

  const toggleCriterion = (crit: string) => {
    setSelectedCriteria(prev =>
      prev.includes(crit) ? prev.filter(c => c !== crit) : [...prev, crit]
    );
  };

  const socialHealthReferrals = useMemo(
    () =>
      referrals.filter(
        r =>
          r.ministereCible === 'ACTION_SOCIALE_PROTECTION' ||
          r.ministereCible === 'SANTE_PUBLIQUE_MSP'
      ),
    [referrals]
  );

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = anonymiserIdentite
      ? `Dossier Anonymisé ${targetMinistry === 'ACTION_SOCIALE_PROTECTION' ? 'SOC' : 'MSP'}-${Date.now().toString(36).slice(-4).toUpperCase()} (${age} ans)`
      : beneficiaireNom.trim();

    if (!displayName) return;

    const motifFinal =
      selectedCriteria.length > 0
        ? `${selectedCriteria.join(' ; ')}${motifComplement ? ` — ${motifComplement}` : ''}`
        : motifComplement || 'Prise en charge urgente élève vulnérable';

    const justificationPrerogative =
      targetMinistry === 'ACTION_SOCIALE_PROTECTION'
        ? 'L\'établissement MEN maintient la place scolaire de l\'élève, mais l\'enquête sociale, le placement en famille d\'accueil (ENA), la protection juridique VBG ou les allocations d\'aide sociale relèvent exclusivement du Ministère de l\'Action Sociale (MASPFPE).'
        : 'L\'école assure le dépistage initial et les premiers secours, mais la prise en charge clinique, thérapeutique (CRENI/CRENAS), psychiatrique ou épidémique relève exclusivement du Ministère de la Santé Publique (MSP).';

    const piecesJointes = [
      'Fiche Structurée de Transfert MEN (F-TS-SS)',
      targetMinistry === 'ACTION_SOCIALE_PROTECTION'
        ? 'Rapport Confidentiel Protection Enfant'
        : 'Bon de Référence Sanitaire Scolaire',
      ...(tuteurContact ? [`Contact tuteur / chef de site : ${tuteurContact}`] : [])
    ];

    const created = EsuReferralStorageService.addReferral(
      {
        beneficiaireNomOuCode: displayName,
        beneficiaireType,
        age: Number(age || 10),
        sexe,
        regionOrigine,
        communeOrigine,
        villageOuEcoleMEN,
        ministereCible: targetMinistry,
        directionCible,
        motifPrincipal: motifFinal,
        justificationPrerogative,
        urgence,
        statut: 'TRANSMIS_MINISTERE',
        referentMEN: `${currentUser.prenom} ${currentUser.nom}`,
        fonctionReferentMEN: currentUser.roleLibelle,
        pointFocalRecepteur:
          pointFocalRecepteur.trim() ||
          (targetMinistry === 'ACTION_SOCIALE_PROTECTION'
            ? `Service Protection Enfant ${communeOrigine}`
            : `Médecin-Chef / Major CSI ${communeOrigine}`),
        piecesJointes,
        consentementParentalOuTuteur: consentementTuteur,
        dateTransmission: new Date().toISOString().split('T')[0],
        observationsSuivi:
          observationsSuivi.trim() ||
          `Transfert officiel initié depuis ${villageOuEcoleMEN}${tuteurContact ? ` · Tuteur : ${tuteurContact}` : ''}.`
      },
      currentUser
    );

    setLastCreated(created);
    setReferrals(EsuReferralStorageService.getReferrals());
    setToastMessage(`Fiche de transfert ${created.numeroBordereau} transmise officiellement.`);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleExportTransferPdf = (rec: InterministerialReferralRecord) => {
    MinisterialPdfExportService.exportTableToPdf({
      title: `Fiche Officielle de Transfert Interministériel · ${rec.numeroBordereau}`,
      subtitle:
        rec.ministereCible === 'ACTION_SOCIALE_PROTECTION'
          ? 'MEN Niger → Ministère de la Population, de l\'Action Sociale et de la Protection de l\'Enfant'
          : 'MEN Niger → Ministère de la Santé Publique, de la Population et des Affaires Sociales (MSP)',
      category: 'Référencement Élève Vulnérable (Action Sociale / Santé)',
      referenceCode: rec.numeroBordereau,
      legalBase: 'Protocole Interministériel de Protection Enfant, Santé Scolaire & Continuité Éducative',
      authorName: rec.referentMEN,
      authorRole: rec.fonctionReferentMEN,
      columns: [
        { header: 'Champ Structuré', key: 'champ', width: 58 },
        { header: 'Information Certifiée MEN', key: 'valeur', width: 118 }
      ],
      data: [
        { champ: 'Numéro de Bordereau / Date', valeur: `${rec.numeroBordereau} (Émis le ${rec.dateCreation})` },
        { champ: 'Élève / Bénéficiaire', valeur: `${rec.beneficiaireNomOuCode} · Sexe : ${rec.sexe} · Âge : ${rec.age} ans` },
        { champ: 'Structure MEN Émettrice', valeur: `${rec.villageOuEcoleMEN} (${rec.communeOrigine}, DREN ${rec.regionOrigine})` },
        { champ: 'Agent Référent MEN', valeur: `${rec.referentMEN} (${rec.fonctionReferentMEN})` },
        { champ: 'Ministère Destinataire', valeur: rec.ministereCible === 'ACTION_SOCIALE_PROTECTION' ? 'Action Sociale / Protection de l\'Enfant (MASPFPE)' : 'Santé Publique (MSP)' },
        { champ: 'Service / Structure Cible', valeur: `${rec.directionCible} · Point focal : ${rec.pointFocalRecepteur}` },
        { champ: 'Motifs & Vulnérabilité', valeur: rec.motifPrincipal },
        { champ: 'Degré d\'Urgence (SLA)', valeur: rec.urgence },
        { champ: 'Délimitation de Prérogative', valeur: rec.justificationPrerogative },
        { champ: 'Consentement Parent/Tuteur', valeur: rec.consentementParentalOuTuteur ? 'Attesté / Recueilli' : 'Urgence vitale dérogatoire' },
        { champ: 'Pièces Jointes & Statut', valeur: `${rec.piecesJointes.join(', ')} | Statut : ${STATUT_LABELS[rec.statut]}` },
        { champ: 'Observations de Suivi', valeur: rec.observationsSuivi }
      ],
      filename: `Fiche_Transfert_${rec.numeroBordereau}`,
      themeColor: rec.ministereCible === 'SANTE_PUBLIQUE_MSP' ? 'EMERAUDE' : 'OCRE'
    });
  };

  const criteriaList = targetMinistry === 'ACTION_SOCIALE_PROTECTION' ? SOCIAL_CRITERIA : SANTE_CRITERIA;

  return (
    <div className="space-y-5">
      {toastMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          {lastCreated && (
            <button
              type="button"
              onClick={() => handleExportTransferPdf(lastCreated)}
              className="px-3 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <FileDown className="w-3.5 h-3.5" />
              Télécharger Fiche PDF
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* COLONNE GAUCHE : FICHE DE TRANSFERT STRUCTURÉE */}
        <form
          onSubmit={handleSubmitTransfer}
          className="xl:col-span-7 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400">
                FICHE STRUCTURÉE DE TRANSFERT INTERMINISTÉRIEL · F-TS-SS
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-0.5">
                Redirection Officielle d'un Élève Vulnérable (Action Sociale / Santé)
              </h2>
            </div>
            <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
              Traçabilité WORM SHA-256
            </span>
          </div>

          {/* 1. Choix du Ministère Compétent */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200 block">
              1. Ministère Destinataire Compétent *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleMinistrySwitch('ACTION_SOCIALE_PROTECTION')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  targetMinistry === 'ACTION_SOCIALE_PROTECTION'
                    ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 ring-1 ring-amber-500'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 font-black text-xs text-slate-900 dark:text-white">
                  <HeartHandshake className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span>Action Sociale (MASPFPE)</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                  Enfants non accompagnés (ENA), protection VBG, mariage précoce, handicap, aide d'urgence.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleMinistrySwitch('SANTE_PUBLIQUE_MSP')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  targetMinistry === 'SANTE_PUBLIQUE_MSP'
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 font-black text-xs text-slate-900 dark:text-white">
                  <Stethoscope className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>Santé Publique (MSP)</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                  CRENI/CRENAS (malnutrition), blessures, traumatismes de guerre, soins CSI &amp; épidémies.
                </p>
              </button>
            </div>
          </div>

          {/* 2. Identification Élève */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-black text-slate-800 dark:text-slate-200">
                2. Identification de l'Élève Vulnérable
              </label>
              <select
                value={selectedStudentId}
                onChange={e => handleSelectStudent(e.target.value)}
                className="px-2.5 py-1.5 text-[11px] rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
              >
                <option value="MANUAL">-- Saisie manuelle nouvel élève --</option>
                {pdiStudents.map(s => (
                  <option key={s.id} value={s.id}>
                    Pré-remplir : {s.nomComplet} ({s.nimProvisoire} · {s.regionAccueil})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-6 space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Nom complet ou NIM Provisoire *
                  </label>
                  <SpeechDictationButton size="xs" iconOnly onTranscript={t => setBeneficiaireNom(t)} />
                </div>
                <input
                  type="text"
                  required={!anonymiserIdentite}
                  disabled={anonymiserIdentite}
                  value={anonymiserIdentite ? 'Code Anonymisé Protégé généré à l\'envoi' : beneficiaireNom}
                  onChange={e => setBeneficiaireNom(e.target.value)}
                  placeholder="Ex: Aïchatou Mallam (NIM-PDI-2026-0142)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 disabled:opacity-60"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Sexe</label>
                <select
                  value={sexe}
                  onChange={e => setSexe(e.target.value as 'F' | 'M')}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="F">Féminin</option>
                  <option value="M">Masculin</option>
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Âge</label>
                <input
                  type="number"
                  min={3}
                  max={25}
                  value={age}
                  onChange={e => setAge(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Profil</label>
                <select
                  value={beneficiaireType}
                  onChange={e => setBeneficiaireType(e.target.value as any)}
                  className="w-full px-2 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="ENFANT_PDI_REFUGIE">PDI / Réfugié</option>
                  <option value="ELEVE_PRIMAIRE">Primaire</option>
                  <option value="ELEVE_COLLEGE">Collège</option>
                  <option value="ELEVE_LYCEE">Lycée</option>
                  <option value="APPRENANT_AENF">AENF</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={anonymiserIdentite}
                onChange={e => setAnonymiserIdentite(e.target.checked)}
                className="rounded border-slate-400"
              />
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>Anonymiser l'identité civile sur le bordereau (recommandé pour cas sensibles ENA / VBG)</span>
            </label>
          </div>

          {/* 3. Provenance MEN & Structure Réceptrice */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">DREN / Région *</label>
              <select
                value={regionOrigine}
                onChange={e => setRegionOrigine(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {REGIONS_NIGER.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Commune *</label>
              <input
                type="text"
                required
                value={communeOrigine}
                onChange={e => setCommuneOrigine(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">École / Site ETAPE Émetteur *</label>
              <input
                type="text"
                required
                value={villageOuEcoleMEN}
                onChange={e => setVillageOuEcoleMEN(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Service Compétent Destinataire *
              </label>
              <input
                type="text"
                required
                value={directionCible}
                onChange={e => setDirectionCible(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Point Focal Récepteur / Tuteur Contact
              </label>
              <input
                type="text"
                value={pointFocalRecepteur}
                onChange={e => setPointFocalRecepteur(e.target.value)}
                placeholder="Ex: Major CSI ou Chef Service Social"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* 4. Critères cliniques / sociaux structurés */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200 block">
              3. Critères d'Urgence &amp; Besoins Constatés à l'École
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {criteriaList.map(crit => {
                const active = selectedCriteria.includes(crit);
                return (
                  <label
                    key={crit}
                    className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 cursor-pointer transition-colors ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-slate-900 dark:text-white font-semibold'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleCriterion(crit)}
                      className="mt-0.5 rounded border-slate-400"
                    />
                    <span>{crit}</span>
                  </label>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
              <div className="sm:col-span-7 space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Précisions / Constat terrain (dictée vocale possible)
                  </label>
                  <SpeechDictationButton
                    size="xs"
                    iconOnly
                    onTranscript={t => setMotifComplement(prev => (prev ? `${prev} ${t}` : t))}
                  />
                </div>
                <textarea
                  rows={2}
                  value={motifComplement}
                  onChange={e => setMotifComplement(e.target.value)}
                  placeholder="Symptômes observés, contexte familial ou urgence d'hébergement..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-5 space-y-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Délai / Niveau d'Urgence *
                  </label>
                  <select
                    value={urgence}
                    onChange={e => setUrgence(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    <option value="IMMEDIATE_24H">Urgence Immédiate (&lt; 24h)</option>
                    <option value="HAUTE_72H">Haute Priorité (&lt; 72h)</option>
                    <option value="NORMALE_15J">Suivi Programmé (&lt;= 15j)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Téléphone Tuteur / Parent
                  </label>
                  <input
                    type="text"
                    value={tuteurContact}
                    onChange={e => setTuteurContact(e.target.value)}
                    placeholder="+227 9X XX XX XX"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Note d'accompagnement / Observations pour l'agent récepteur
                </label>
                <SpeechDictationButton
                  size="xs"
                  iconOnly
                  onTranscript={t => setObservationsSuivi(prev => (prev ? `${prev} ${t}` : t))}
                />
              </div>
              <input
                type="text"
                value={observationsSuivi}
                onChange={e => setObservationsSuivi(e.target.value)}
                placeholder="Ex: Place scolaire maintenue à l'école durant les soins ; accompagnement assuré par CGDES..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={consentementTuteur}
                onChange={e => setConsentementTuteur(e.target.checked)}
                className="rounded border-slate-400"
              />
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Consentement parental/tuteur recueilli (ou mesure de sauvegarde urgente enfant isolé)</span>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Émetteur : <span className="font-bold text-slate-800 dark:text-slate-200">{currentUser.prenom} {currentUser.nom}</span> · {currentUser.roleLibelle}
            </span>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Transmettre Officiellement &amp; Sceller Fiche
            </button>
          </div>
        </form>

        {/* COLONNE DROITE : REGISTRE DES TRANSFERTS SOCIAL & SANTE */}
        <div className="xl:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Transferts Actifs → Action Sociale &amp; Santé ({socialHealthReferrals.length})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Suivi des prises en charge MASPFPE &amp; MSP avec bordereau PDF
                </p>
              </div>
            </div>

            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {socialHealthReferrals.map(rec => (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {rec.numeroBordereau} · {rec.dateCreation}
                      </div>
                      <div className="text-xs font-black text-slate-900 dark:text-white mt-0.5">
                        {rec.beneficiaireNomOuCode}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        {rec.villageOuEcoleMEN} ({rec.regionOrigine})
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-black shrink-0 ${
                        rec.urgence === 'IMMEDIATE_24H'
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {rec.urgence}
                    </span>
                  </div>

                  <div className="text-xs text-slate-800 dark:text-slate-200 font-semibold">
                    → {rec.ministereCible === 'ACTION_SOCIALE_PROTECTION' ? 'Action Sociale (MASPFPE)' : 'Santé Publique (MSP)'} · {rec.directionCible}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rec.motifPrincipal}
                  </p>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{STATUT_LABELS[rec.statut]}</span>
                      {rec.accuseReceptionRef && (
                        <span className="font-mono text-emerald-700 dark:text-emerald-400">
                          · AR {rec.accuseReceptionRef}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {rec.statut !== 'PRIS_EN_CHARGE' && rec.statut !== 'CLOTURE_SUIVI' && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = EsuReferralStorageService.updateReferralStatus(
                              rec.id,
                              'PRIS_EN_CHARGE',
                              'Accusé de prise en charge confirmé par service partenaire.',
                              currentUser
                            );
                            setReferrals(next);
                          }}
                          className="px-2 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <UserCheck className="w-3 h-3" />
                          Valider Prise en Charge
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleExportTransferPdf(rec)}
                        className="px-2 py-1 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <FileDown className="w-3 h-3" />
                        PDF
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
