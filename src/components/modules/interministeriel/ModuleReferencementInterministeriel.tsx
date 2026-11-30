/**
 * SIGEA-MEN Niger V5.0 - Module Référencement Interministériel & Passerelles selon Prérogatives
 * Orientation traçable d'élèves, apprenants AENF, jeunes et communautés vers :
 * MESRIT (Supérieur), MEFTP (Formation Prof./Apprentissage), Intérieur (État Civil/CNE/FDS),
 * Action Sociale (Protection Enfant), Développement Communautaire, Santé Publique (MSP), Jeunesse.
 */

import React, { useState, useMemo } from 'react';
import {
  Send,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileDown,
  FileSpreadsheet,
  Plus,
  Search,
  Scale,
  Building2,
  ShieldAlert,
  GraduationCap,
  HeartHandshake,
  Eye,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  PARTNER_MINISTRIES_PREROGATIVES,
  InterministerialReferralRecord,
  MinisterePartenaireCode,
  StatutReferencement
} from '../../../data/nigerTerritorialCrisisReferralData';
import { EsuReferralStorageService } from '../../../services/esuReferralStorageService';
import {
  RichMultiSectionForm,
  RichFormField,
  RichFormSection
} from '../../forms/RichMultiSectionForm';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { TableDataExportService } from '../../../services/tableExportService';
import { SpeechDictationButton } from '../../common/SpeechDictationButton';
import { FicheTransfertSocialSante } from './FicheTransfertSocialSante';

interface ModuleReferencementInterministerielProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

type RefTab = 'GUICHET' | 'TRANSFERT_SS' | 'SUIVI' | 'ORIENTATION_POST' | 'PROTECTION_URGENCE' | 'FICHE30';

const STATUT_LABELS: Record<StatutReferencement, string> = {
  BROUILLON: 'Brouillon Local',
  VISE_ETAB_ICEP: 'Visé École / Inspection MEN',
  TRANSMIS_MINISTERE: 'Transmis au Ministère Cible',
  PRIS_EN_CHARGE: 'Pris en Charge (Accusé OK)',
  COMPLEMENT_REQUIS: 'Complément Pièces Requis',
  CLOTURE_SUIVI: 'Clôturé · Objectif Atteint'
};

const REF_FORM_SECTIONS: RichFormSection[] = [
  {
    id: 'SEC_BEN',
    titre: 'Identification du Bénéficiaire (Élève / Apprenant / Communauté)',
    description: 'Identité civile ou NIM provisoire / code anonymisé en cas de dossier de protection sensible.'
  },
  {
    id: 'SEC_MEN_SRC',
    titre: 'Origine MEN (DREN, Commune, Village, École & Référent)',
    description: 'Structure scolaire émettrice ayant constaté le besoin dépassant les prérogatives du MEN.'
  },
  {
    id: 'SEC_DEST',
    titre: 'Ministère Partenaire Cible & Justification de Prérogative',
    description: 'Sélection stricte du ministère compétent selon les attributions légales de la République du Niger.'
  },
  {
    id: 'SEC_PIECES',
    titre: 'Dossier Technique, Consentement & Niveau d\'Urgence (SLA)',
    description: 'Pièces jointes requises pour éviter tout rejet et délai d\'intervention attendu.'
  },
  {
    id: 'SEC_SUIVI',
    titre: 'Transmission, Point Focal Récepteur & Suivi Retour',
    description: 'Coordonnées des points focaux interministériels et modalités de retour d\'information.'
  }
];

const REF_FORM_FIELDS: RichFormField[] = [
  { key: 'beneficiaireNomOuCode', label: '1. Nom Complet ou Code Anonymisé (NIM / ENA)', type: 'text', sectionId: 'SEC_BEN', required: true, placeholder: 'Ex: Mariam Ibrahim (NIM-PDI-2026-0512)' },
  {
    key: 'beneficiaireType',
    label: '2. Profil du Bénéficiaire',
    type: 'select',
    sectionId: 'SEC_BEN',
    required: true,
    defaultValue: 'ELEVE_COLLEGE',
    options: [
      { value: 'ELEVE_PRIMAIRE', label: 'Élève Primaire (CI-CM2)' },
      { value: 'ELEVE_COLLEGE', label: 'Élève Collège (6e-3e)' },
      { value: 'ELEVE_LYCEE', label: 'Élève Lycée / Néo-Bachelier' },
      { value: 'APPRENANT_AENF', label: 'Apprenant(e) AENF / Classe Passerelle' },
      { value: 'JEUNE_DECROCHEUR', label: 'Jeune Décrocheur 15-18 ans' },
      { value: 'ENFANT_PDI_REFUGIE', label: 'Enfant Réfugié / PDI / ENA' },
      { value: 'COMMUNAUTE_ECOLE', label: 'École / Village Sinistré (Collectif)' }
    ]
  },
  {
    key: 'sexe',
    label: '3. Sexe',
    type: 'select',
    sectionId: 'SEC_BEN',
    required: true,
    defaultValue: 'F',
    options: [
      { value: 'F', label: 'Féminin' },
      { value: 'M', label: 'Masculin' }
    ]
  },
  { key: 'age', label: '4. Âge (ans)', type: 'number', sectionId: 'SEC_BEN', required: true, defaultValue: 15, min: 3, max: 35 },
  { key: 'statutCivilRef', label: '5. Situation État Civil / Asile', type: 'select', sectionId: 'SEC_BEN', defaultValue: 'SANS_ACTE', options: [
    { value: 'ACTE_VALIDE', label: 'Acte de naissance / CNI valide' },
    { value: 'SANS_ACTE', label: 'Sans acte de naissance (NIM Provisoire)' },
    { value: 'REFUGIE_UNHCR', label: 'Carte Réfugié UNHCR / CNE' },
    { value: 'COLLECTIF', label: 'Dossier Collectif École/Village' }
  ] },
  { key: 'vulnerabiliteAssociee', label: '6. Contexte de Crise / Vulnérabilité Associée', type: 'text', sectionId: 'SEC_BEN', placeholder: 'Ex: PDI zone Tillabéri, ENA, Bachelier vulnérable...' },
  {
    key: 'regionOrigine',
    label: '7. Région MEN Émettrice (DREN)',
    type: 'select',
    sectionId: 'SEC_MEN_SRC',
    required: true,
    defaultValue: 'Tillabéri',
    options: ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => ({ value: r, label: `DREN ${r}` }))
  },
  { key: 'departementOrigine', label: '8. Département / DDEP Émetteur', type: 'text', sectionId: 'SEC_MEN_SRC', required: true, placeholder: 'Ex: Torodi, Diffa, Gaya...' },
  { key: 'communeOrigine', label: '9. Commune d\'Origine', type: 'text', sectionId: 'SEC_MEN_SRC', required: true, placeholder: 'Ex: Makalondi, Chétimari...' },
  { key: 'villageOuEcoleMEN', label: '10. Village / Établissement Scolaire MEN Émetteur', type: 'text', sectionId: 'SEC_MEN_SRC', required: true, colSpan: 2, placeholder: 'Ex: CEG Tillabéri 2 / Centre ETAPE Sayam' },
  { key: 'referentMEN', label: '11. Nom du Référent Émetteur MEN', type: 'text', sectionId: 'SEC_MEN_SRC', required: true, placeholder: 'Directeur, Proviseur, Conseiller Orientation, ICEP...' },
  { key: 'fonctionReferentMEN', label: '12. Fonction & Niveau Hiérarchique Émetteur', type: 'text', sectionId: 'SEC_MEN_SRC', required: true, defaultValue: 'Chef d\'Établissement / Inspecteur ICEP' },
  { key: 'telephoneReferentMEN', label: '13. Téléphone Référent MEN', type: 'text', sectionId: 'SEC_MEN_SRC', placeholder: '+227 9X XX XX XX' },
  {
    key: 'ministereCible',
    label: '14. Ministère Partenaire Destinataire (Selon Prérogatives)',
    type: 'select',
    sectionId: 'SEC_DEST',
    required: true,
    defaultValue: 'INTERIEUR_DREC_CNE_FDS',
    options: PARTNER_MINISTRIES_PREROGATIVES.map(m => ({ value: m.code, label: `${m.sigle} — ${m.nomOfficiel}` }))
  },
  { key: 'directionCible', label: '15. Direction / Service Technique Cible dans ce Ministère', type: 'text', sectionId: 'SEC_DEST', required: true, colSpan: 2, placeholder: 'Ex: ANAB / CFP Téra / DREC Mairie / MASPFPE Diffa / CSI District' },
  { key: 'motifPrincipal', label: '16. Objet Précis du Référencement / Orientation', type: 'text', sectionId: 'SEC_DEST', required: true, colSpan: 2, placeholder: 'Ex: Jugement supplétif BEPC, Admission CFP Mécanique Solaire, Tutelle ENA...' },
  {
    key: 'naturePrestationDemandee',
    label: '17. Catégorie Légale d\'Intervention Demandée',
    type: 'select',
    sectionId: 'SEC_DEST',
    required: true,
    defaultValue: 'ORIENTATION_FORMATION_SUPERIEUR',
    options: [
      { value: 'ORIENTATION_FORMATION_SUPERIEUR', label: 'Orientation Post-MEN (Supérieur MESRIT / Pro MEFTP)' },
      { value: 'ETAT_CIVIL_ASILE', label: 'État Civil / Jugement Supplétif / Statut CNE' },
      { value: 'PROTECTION_ENFANT_SOCIAL', label: 'Protection Enfant (ENA, VBG, Tutelle, Filet Social)' },
      { value: 'SANTE_NUTRITION_PSY', label: 'Soin Clinique / CRENI / Santé Mentale MSP' },
      { value: 'SECURITE_FDS_GENIE', label: 'Escorte FDS / Protection Civile / Digue / Relocalisation' },
      { value: 'REINSERTION_JEUNESSE', label: 'Service Civique & Insertion Socio-Éducative Jeunesse' }
    ]
  },
  { key: 'justificationPrerogative', label: '18. Motivation Juridique (Limite MEN -> Prérogative Ministère Cible)', type: 'textarea', sectionId: 'SEC_DEST', required: true, colSpan: 3, placeholder: 'Expliquer pourquoi la prestation relève du ministère destinataire...' },
  {
    key: 'urgence',
    label: '19. Degré d\'Urgence & SLA Attendu',
    type: 'select',
    sectionId: 'SEC_PIECES',
    required: true,
    defaultValue: 'HAUTE_72H',
    options: [
      { value: 'IMMEDIATE_24H', label: 'Urgence Critique (< 24h) — Santé/Sécurité/ENA' },
      { value: 'HAUTE_72H', label: 'Haute Priorité (< 72h) — État Civil Examen / Crise' },
      { value: 'NORMALE_15J', label: 'Circuit Normal (<= 15 jours) — Orientation MESRIT/MEFTP' }
    ]
  },
  {
    key: 'piecesJointes',
    label: '20. Pièces Constitutives du Dossier de Référencement',
    type: 'checkboxGroup',
    sectionId: 'SEC_PIECES',
    required: true,
    defaultValue: ['Fiche Positionnement / Scolarité MEN'],
    colSpan: 3,
    options: [
      { value: 'Fiche Positionnement / Scolarité MEN', label: 'Attestation / Positionnement MEN' },
      { value: 'Relevés de notes / Diplôme BAC-BEPC', label: 'Relevés de notes / Diplôme' },
      { value: 'Témoignage Chef Village / Site PDI', label: 'Attestation Témoignage État Civil' },
      { value: 'Rapport Confidentiel Psychosocial / Santé', label: 'Rapport Social / Santé Confidentiel' },
      { value: 'Relevés GPS & PV Conseil Municipal', label: 'Relevés GPS / PV Communal' },
      { value: 'Carte UNHCR / Récépissé CNE', label: 'Pièce UNHCR / CNE' }
    ]
  },
  { key: 'consentementParentalOuTuteur', label: '21. Consentement Éclairé Élève / Parent / Tuteur Recueilli ?', type: 'checkbox', sectionId: 'SEC_PIECES', defaultValue: true, helperText: 'Oui — Accord du bénéficiaire ou représentant légal attesté' },
  { key: 'anonymisationProtection', label: '22. Masquage Anonymisé des Données Sensibles Activé ?', type: 'checkbox', sectionId: 'SEC_PIECES', defaultValue: false, helperText: 'Recommandé pour dossiers ENA / VBG / Sécurité' },
  { key: 'maintienPlaceScolaireMEN', label: '23. Maintien de la Place Scolaire MEN Pendant la Prise en Charge ?', type: 'checkbox', sectionId: 'SEC_PIECES', defaultValue: true, helperText: 'Oui — L\'élève reste inscrit durant le traitement social/médical/état-civil' },
  { key: 'pointFocalRecepteur', label: '24. Point Focal Désigné au Ministère Partenaire', type: 'text', sectionId: 'SEC_SUIVI', required: true, placeholder: 'Nom / Fonction du correspondant destinataire' },
  { key: 'telephoneRecepteur', label: '25. Contact Point Focal Récepteur', type: 'text', sectionId: 'SEC_SUIVI', placeholder: '+227 XX XX XX XX' },
  { key: 'canalTransmission', label: '26. Canal de Transmission Officiel', type: 'select', sectionId: 'SEC_SUIVI', defaultValue: 'PORTAIL_SIGEA_MTLS', options: [
    { value: 'PORTAIL_SIGEA_MTLS', label: 'Passerelle Numérique SIGEA / mTLS' },
    { value: 'BORDEREAU_SCELLE_MAIN', label: 'Bordereau PDF Scellé Remis en Main Propre / Courrier' },
    { value: 'COMMISSION_PREFECTORALE', label: 'Guichet Préfectoral / Commission Mixte' }
  ] },
  { key: 'dateEcheanceRetour', label: '27. Date Limite de Retour / Accusé Attendu', type: 'date', sectionId: 'SEC_SUIVI', defaultValue: '2026-10-05' },
  { key: 'visaHierarchiqueMEN', label: '28. Autorité MEN de Visa (Directeur / ICEP / DDEP / DREN)', type: 'text', sectionId: 'SEC_SUIVI', defaultValue: 'Visa DDEP / Inspection Circonscription' },
  { key: 'indicateurResultatAttendu', label: '29. Résultat Attendu à la Clôture du Référencement', type: 'text', sectionId: 'SEC_SUIVI', placeholder: 'Ex: Délivrance acte naissance, Admission CFP, Inscription UAM...' },
  { key: 'observationsSuivi', label: '30. Observations Complémentaires & Coordination Terrain', type: 'textarea', sectionId: 'SEC_SUIVI', colSpan: 3, placeholder: 'Détails logistiques, besoins d\'accompagnement physique ou suivi conjoint...' }
];

export const ModuleReferencementInterministeriel: React.FC<ModuleReferencementInterministerielProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<RefTab>('GUICHET');
  const [referrals, setReferrals] = useState<InterministerialReferralRecord[]>(() =>
    EsuReferralStorageService.getReferrals()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [ministryFilter, setMinistryFilter] = useState<string>('ALL');
  const [statutFilter, setStatutFilter] = useState<string>('ALL');
  const [prefillMinistry, setPrefillMinistry] = useState<MinisterePartenaireCode | null>(null);
  const [selectedReferral, setSelectedReferral] = useState<InterministerialReferralRecord | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  React.useEffect(() => {
    const refresh = () => setReferrals(EsuReferralStorageService.getReferrals());
    window.addEventListener('sigea:esu_data_updated', refresh);
    return () => window.removeEventListener('sigea:esu_data_updated', refresh);
  }, []);

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'ref_guichet') setActiveTab('GUICHET');
    else if (activeSubModule === 'ref_transfert_social_sante') setActiveTab('TRANSFERT_SS');
    else if (activeSubModule === 'ref_suivi') setActiveTab('SUIVI');
    else if (activeSubModule === 'ref_orientation_post') setActiveTab('ORIENTATION_POST');
    else if (activeSubModule === 'ref_protection_etatcivil') setActiveTab('PROTECTION_URGENCE');
    else if (activeSubModule === 'ref_fiche30') setActiveTab('FICHE30');
  }, [activeSubModule]);

  const filteredReferrals = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return referrals.filter(r => {
      if (ministryFilter !== 'ALL' && r.ministereCible !== ministryFilter) return false;
      if (statutFilter !== 'ALL' && r.statut !== statutFilter) return false;
      if (!q) return true;
      return (
        r.numeroBordereau.toLowerCase().includes(q) ||
        r.beneficiaireNomOuCode.toLowerCase().includes(q) ||
        r.motifPrincipal.toLowerCase().includes(q) ||
        r.directionCible.toLowerCase().includes(q) ||
        r.regionOrigine.toLowerCase().includes(q)
      );
    });
  }, [referrals, searchQuery, ministryFilter, statutFilter]);

  const kpis = useMemo(() => {
    const total = referrals.length;
    const prisEnCharge = referrals.filter(r => r.statut === 'PRIS_EN_CHARGE' || r.statut === 'CLOTURE_SUIVI').length;
    const urgents = referrals.filter(r => r.urgence === 'IMMEDIATE_24H' && r.statut !== 'CLOTURE_SUIVI').length;
    const enCours = referrals.filter(r => r.statut === 'VISE_ETAB_ICEP' || r.statut === 'TRANSMIS_MINISTERE').length;
    return { total, prisEnCharge, urgents, enCours };
  }, [referrals]);

  const handleLaunchReferralForMinistry = (minCode: MinisterePartenaireCode) => {
    setPrefillMinistry(minCode);
    setActiveTab('FICHE30');
  };

  const prefillValues = useMemo(() => {
    if (!prefillMinistry) return undefined;
    const desc = PARTNER_MINISTRIES_PREROGATIVES.find(m => m.code === prefillMinistry);
    if (!desc) return undefined;
    return {
      ministereCible: desc.code,
      directionCible: desc.directionPointFocal,
      justificationPrerogative: desc.horsPrerogativeMEN,
      motifPrincipal: desc.motifsReferencementDepuisMEN[0] || ''
    };
  }, [prefillMinistry]);

  const handleExportPdfList = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'Registre Interministériel de Référencement & Orientation (Passerelles MEN)',
      subtitle: 'Transferts traçables selon prérogatives : MESRIT, MEFTP, Intérieur, Action Sociale, Dév. Comm., Santé & Jeunesse',
      category: 'Coordination Interministérielle État du Niger',
      referenceCode: 'MEN-REF-2026',
      legalBase: 'Décrets Portant Attributions des Ministères de la République du Niger',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      columns: [
        { header: 'N° Bordereau', key: 'numeroBordereau', width: 32 },
        { header: 'Bénéficiaire', key: 'beneficiaire', width: 42 },
        { header: 'Ministère Cible', key: 'ministere', width: 35 },
        { header: 'Motif & Prérogative', key: 'motifPrincipal', width: 52 },
        { header: 'Urgence & Statut', key: 'statut', width: 30 }
      ],
      data: filteredReferrals.map(r => ({
        numeroBordereau: r.numeroBordereau,
        beneficiaire: `${r.beneficiaireNomOuCode} (${r.regionOrigine})`,
        ministere: `${r.ministereCible} · ${r.directionCible}`,
        motifPrincipal: r.motifPrincipal,
        statut: `${r.urgence} · ${STATUT_LABELS[r.statut]}`
      })),
      metrics: [
        { label: 'Total Dossiers', value: kpis.total },
        { label: 'Pris en Charge', value: kpis.prisEnCharge },
        { label: 'En Transmission', value: kpis.enCours },
        { label: 'Urgences 24h', value: kpis.urgents }
      ],
      filename: `SIGEA_Referencement_Interministeriel_${new Date().toISOString().split('T')[0]}`,
      themeColor: 'EMERAUDE'
    });
  };

  const handleExportSingleBordereau = (r: InterministerialReferralRecord) => {
    MinisterialPdfExportService.exportTableToPdf({
      title: `Bordereau Officiel de Référencement · ${r.numeroBordereau}`,
      subtitle: `Transmission MEN (${r.villageOuEcoleMEN}) -> ${r.ministereCible}`,
      category: 'Acte Interministériel de Passage de Relais',
      referenceCode: r.numeroBordereau,
      legalBase: 'Protocole Interministériel de Compétences & Prérogatives',
      authorName: r.referentMEN,
      authorRole: r.fonctionReferentMEN,
      columns: [
        { header: 'Rubrique Officielle', key: 'champ', width: 55 },
        { header: 'Contenu Certifié', key: 'valeur', width: 120 }
      ],
      data: [
        { champ: 'Numéro de Bordereau', valeur: r.numeroBordereau },
        { champ: 'Date de Création', valeur: r.dateCreation },
        { champ: 'Bénéficiaire', valeur: `${r.beneficiaireNomOuCode} (${r.sexe}, ${r.age} ans)` },
        { champ: 'Origine MEN', valeur: `${r.regionOrigine} · ${r.communeOrigine} · ${r.villageOuEcoleMEN}` },
        { champ: 'Ministère Destinataire', valeur: `${r.ministereCible} — ${r.directionCible}` },
        { champ: 'Motif Principal', valeur: r.motifPrincipal },
        { champ: 'Justification de Prérogative', valeur: r.justificationPrerogative },
        { champ: 'Pièces Jointes', valeur: r.piecesJointes.join(', ') },
        { champ: 'Point Focal Récepteur', valeur: r.pointFocalRecepteur },
        { champ: 'Statut & Accusé', valeur: `${STATUT_LABELS[r.statut]} ${r.accuseReceptionRef ? `(${r.accuseReceptionRef})` : ''}` },
        { champ: 'Observations de Suivi', valeur: r.observationsSuivi }
      ],
      filename: `${r.numeroBordereau}`,
      themeColor: 'OCRE'
    });
  };

  const handleExportExcel = () => {
    TableDataExportService.exportToExcel({
      filename: `SIGEA_Referencements_${new Date().toISOString().split('T')[0]}`,
      title: 'Dossiers de Référencement Interministériel MEN',
      sheetName: 'Referencements',
      data: filteredReferrals.map(r => ({
        Bordereau: r.numeroBordereau,
        Date: r.dateCreation,
        Beneficiaire: r.beneficiaireNomOuCode,
        Type: r.beneficiaireType,
        Region: r.regionOrigine,
        Ecole_MEN: r.villageOuEcoleMEN,
        Ministere_Cible: r.ministereCible,
        Direction_Cible: r.directionCible,
        Motif: r.motifPrincipal,
        Urgence: r.urgence,
        Statut: STATUT_LABELS[r.statut],
        Accuse: r.accuseReceptionRef || 'En attente'
      }))
    });
  };

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-700 text-white shadow-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* En-tête Institutionnel */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span>COORDINATION GOUVERNEMENTALE INTERMINISTÉRIELLE</span>
              <span>·</span>
              <span>RESPECT STRICT DES PRÉROGATIVES MINISTÉRIELLES</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <Send className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              Passerelles &amp; Référencement vers les Autres Ministères (7 Départements d'État)
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Lorsque le besoin d'un élève, apprenant, jeune décrocheur ou village scolaire sort du champ légal du MEN, générez un bordereau officiel traçable vers le ministère compétent : MESRIT (Supérieur), MEFTP (Formation Pro/Apprentissage), Intérieur (État Civil/CNE/FDS), Action Sociale (Protection Enfant), Développement Communautaire, Santé Publique (MSP) ou Jeunesse.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportExcel}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Excel
            </button>
            <button
              type="button"
              onClick={handleExportPdfList}
              className="px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              PDF Consolidé
            </button>
            <button
              type="button"
              onClick={() => {
                setPrefillMinistry(null);
                setActiveTab('FICHE30');
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nouveau Bordereau (30 Champs)
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Ministères Interconnectés</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">7</div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">Prérogatives délimitées</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Dossiers Émis</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{kpis.total}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">{kpis.enCours} en transmission</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Pris en Charge Effectifs</div>
            <div className="text-xl font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">{kpis.prisEnCharge}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Accusés réception validés</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Urgences 24h Actives</div>
            <div className="text-xl font-black font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-0.5">{kpis.urgents}</div>
            <div className="text-[11px] text-rose-700 dark:text-rose-400 font-semibold">Protection / Santé / FDS</div>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 gap-y-1 ">
        {[
          { id: 'GUICHET', label: '1. Guichet 7 Ministères & Prérogatives', icon: <Scale className="w-4 h-4" /> },
          { id: 'TRANSFERT_SS', label: '2. Fiche Transfert Action Sociale & Santé', icon: <HeartHandshake className="w-4 h-4" /> },
          { id: 'SUIVI', label: `3. Suivi des Transferts & Accusés (${referrals.length})`, icon: <Clock className="w-4 h-4" /> },
          { id: 'ORIENTATION_POST', label: '4. Passerelles MEFTP (Pro) & MESRIT (Supérieur)', icon: <GraduationCap className="w-4 h-4" /> },
          { id: 'PROTECTION_URGENCE', label: '5. Urgences État Civil, Social, Santé & FDS', icon: <ShieldAlert className="w-4 h-4" /> },
          { id: 'FICHE30', label: '6. Bordereau Officiel Référencement (30 Champs)', icon: <Plus className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as RefTab)}
            className={`px-3.5 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-emerald-600 text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB TRANSFERT ACTION SOCIALE & SANTE */}
      {activeTab === 'TRANSFERT_SS' && (
        <FicheTransfertSocialSante currentUser={currentUser} />
      )}

      {/* TAB 1 : GUICHET DES 7 MINISTERES */}
      {activeTab === 'GUICHET' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PARTNER_MINISTRIES_PREROGATIVES.map(m => {
            const count = referrals.filter(r => r.ministereCible === m.code).length;
            return (
              <div key={m.code} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono font-black text-emerald-700 dark:text-emerald-400">
                        {m.sigle} · SLA {m.delaiSlaJours}j
                      </div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                        {m.nomOfficiel}
                      </h3>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Point focal : <span className="font-semibold text-slate-800 dark:text-slate-200">{m.directionPointFocal}</span>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-black tabular-nums text-amber-700 dark:text-amber-400 shrink-0">
                      {count} doss.
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs text-slate-800 dark:text-slate-200">
                    <span className="font-black text-amber-800 dark:text-amber-300">Frontière Prérogative MEN : </span>
                    {m.horsPrerogativeMEN}
                  </div>

                  <div>
                    <div className="text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1.5">
                      Motifs de Référencement depuis le MEN
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {m.motifsReferencementDepuisMEN.map((mot, i) => (
                        <li key={i}>• {mot}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMinistryFilter(m.code);
                      setActiveTab('SUIVI');
                    }}
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:underline cursor-pointer"
                  >
                    Voir dossiers ({count})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLaunchReferralForMinistry(m.code)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Émettre Référencement</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2 : SUIVI DES TRANSFERTS */}
      {activeTab === 'SUIVI' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Rechercher bordereau, bénéficiaire, motif ou région..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <SpeechDictationButton size="sm" iconOnly onTranscript={t => setSearchQuery(t)} />
            </div>

            <select
              value={ministryFilter}
              onChange={e => setMinistryFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Tous les 7 Ministères Partenaires</option>
              {PARTNER_MINISTRIES_PREROGATIVES.map(m => (
                <option key={m.code} value={m.code}>{m.sigle}</option>
              ))}
            </select>

            <select
              value={statutFilter}
              onChange={e => setStatutFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Tous Statuts</option>
              {Object.entries(STATUT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] font-black uppercase text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-3">Bordereau &amp; Date</th>
                    <th className="py-3 px-3">Bénéficiaire &amp; Origine MEN</th>
                    <th className="py-3 px-3">Ministère Partenaire Cible</th>
                    <th className="py-3 px-3">Motif &amp; Urgence</th>
                    <th className="py-3 px-3">Statut &amp; Accusé</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredReferrals.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{r.numeroBordereau}</div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{r.dateCreation}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">{r.beneficiaireNomOuCode}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          {r.regionOrigine} · {r.villageOuEcoleMEN}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-black text-slate-900 dark:text-white">{r.ministereCible}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{r.directionCible}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{r.motifPrincipal}</div>
                        <div className={`text-[11px] font-bold mt-0.5 ${
                          r.urgence === 'IMMEDIATE_24H' ? 'text-rose-700 dark:text-rose-400' : 'text-amber-700 dark:text-amber-400'
                        }`}>
                          {r.urgence}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">{STATUT_LABELS[r.statut]}</div>
                        {r.accuseReceptionRef && (
                          <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                            AR: {r.accuseReceptionRef}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleExportSingleBordereau(r)}
                            className="px-2 py-1 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[11px] font-bold cursor-pointer"
                            title="Exporter Bordereau PDF"
                          >
                            PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedReferral(r);
                              setStatusNote('');
                            }}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Piloter
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3 : PASSERELLES MEFTP / MESRIT */}
      {activeTab === 'ORIENTATION_POST' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">PASSERELLE POST-BAC → MESRIT / ANAB</div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Orientation Universitaire &amp; Bourses Sociales (Y compris Réfugiés/PDI Bacheliers)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Transmission certifiée des dossiers de terminale et attestations de réussite au BAC du MEN vers les Universités Publiques du Niger (UAM, UDDM, UDH, UZ, UT, UAZ, UD, UTah) et l'ANAB.
            </p>
            <div className="space-y-2 pt-2">
              {referrals.filter(r => r.ministereCible === 'MESRIT').map(r => (
                <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{r.beneficiaireNomOuCode}</div>
                    <div className="text-slate-600 dark:text-slate-400">{r.motifPrincipal}</div>
                  </div>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{STATUT_LABELS[r.statut]}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleLaunchReferralForMinistry('MESRIT')}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              Créer Dossier Orientation MESRIT
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">PASSERELLE MÉTIERS &amp; APPRENTISSAGE → MEFTP</div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Orientation vers Centres de Formation Professionnelle (CFP / CFPT) &amp; Apprentissage Dual
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Pour les apprenants issus des classes passerelles (AENF/SSA-P), sortants de CM2 ou décrocheurs de collège (14-24 ans), transition encadrée vers les filières métiers du MEFTP.
            </p>
            <div className="space-y-2 pt-2">
              {referrals.filter(r => r.ministereCible === 'MEFTP').map(r => (
                <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{r.beneficiaireNomOuCode}</div>
                    <div className="text-slate-600 dark:text-slate-400">{r.motifPrincipal}</div>
                  </div>
                  <span className="font-bold text-amber-700 dark:text-amber-400">{STATUT_LABELS[r.statut]}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleLaunchReferralForMinistry('MEFTP')}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
            >
              Orienter Apprenant vers MEFTP
            </button>
          </div>
        </div>
      )}

      {/* TAB 4 : URGENCES ETAT CIVIL / SOCIAL / SANTE / DEV COMM / FDS */}
      {activeTab === 'PROTECTION_URGENCE' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                File Prioritaire État Civil, Protection Enfant, Santé &amp; Aménagement Communautaire
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Traitement accéléré des jugements supplétifs (Intérieur/Mairies), enfants isolés ENA/VBG (Action Sociale), urgences nutrition/trauma (MSP) et relocalisations foncières (Développement Communautaire).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(['INTERIEUR_DREC_CNE_FDS', 'ACTION_SOCIALE_PROTECTION', 'SANTE_PUBLIQUE_MSP', 'DEV_COMMUNAUTAIRE', 'JEUNESSE_SERVICE_CIVIQUE'] as MinisterePartenaireCode[]).map(code => {
              const info = PARTNER_MINISTRIES_PREROGATIVES.find(m => m.code === code)!;
              const items = referrals.filter(r => r.ministereCible === code);
              return (
                <div key={code} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono font-bold text-rose-700 dark:text-rose-400">{info.sigle} · {items.length} dossier(s)</div>
                    <div className="text-sm font-black text-slate-900 dark:text-white mt-1">{info.directionPointFocal}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{info.motifsReferencementDepuisMEN[0]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLaunchReferralForMinistry(code)}
                    className="w-full py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 hover:border-emerald-500 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    + Saisir Référencement {info.sigle}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5 : BORDEREAU 30 CHAMPS */}
      {activeTab === 'FICHE30' && (
        <RichMultiSectionForm
          formCode="F-REF-30"
          title="Bordereau Officiel de Référencement & Orientation Interministérielle"
          subtitle="Formulaire structuré à 30 champs garantissant la conformité légale des transferts hors prérogatives MEN"
          legalBasis="Décrets d'Attributions Gouvernementales & Protocole de Protection Réfugiés/PDI"
          sections={REF_FORM_SECTIONS}
          fields={REF_FORM_FIELDS}
          currentUser={currentUser}
          initialValues={prefillValues}
          submitLabel="Émettre Bordereau Interministériel WORM"
          onSubmitForm={vals => {
            const created = EsuReferralStorageService.addReferral(
              {
                beneficiaireNomOuCode: vals.beneficiaireNomOuCode,
                beneficiaireType: vals.beneficiaireType,
                age: Number(vals.age || 12),
                sexe: vals.sexe || 'F',
                regionOrigine: vals.regionOrigine,
                communeOrigine: vals.communeOrigine,
                villageOuEcoleMEN: vals.villageOuEcoleMEN,
                ministereCible: vals.ministereCible,
                directionCible: vals.directionCible,
                motifPrincipal: vals.motifPrincipal,
                justificationPrerogative: vals.justificationPrerogative,
                urgence: vals.urgence,
                statut: 'VISE_ETAB_ICEP',
                referentMEN: vals.referentMEN,
                fonctionReferentMEN: vals.fonctionReferentMEN,
                pointFocalRecepteur: vals.pointFocalRecepteur,
                piecesJointes: Array.isArray(vals.piecesJointes) ? vals.piecesJointes : ['Attestation MEN'],
                consentementParentalOuTuteur: Boolean(vals.consentementParentalOuTuteur),
                observationsSuivi: vals.observationsSuivi || 'Dossier émis et visé au niveau local MEN.'
              },
              currentUser
            );
            setReferrals(EsuReferralStorageService.getReferrals());
            notify(`Bordereau ${created.numeroBordereau} émis vers ${created.ministereCible}`);
          }}
        />
      )}

      {/* MODAL PILOTAGE WORKFLOW REFERENCEMENT */}
      {selectedReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {selectedReferral.numeroBordereau} · {STATUT_LABELS[selectedReferral.statut]}
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                  {selectedReferral.beneficiaireNomOuCode}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  MEN ({selectedReferral.villageOuEcoleMEN}) → <span className="font-bold">{selectedReferral.ministereCible}</span> ({selectedReferral.directionCible})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReferral(null)}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <span className="font-bold text-slate-900 dark:text-white">Motif : </span>
                <span className="text-slate-700 dark:text-slate-300">{selectedReferral.motifPrincipal}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <span className="font-bold text-slate-900 dark:text-white">Justification prérogative : </span>
                <span className="text-slate-700 dark:text-slate-300">{selectedReferral.justificationPrerogative}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <span className="font-bold text-slate-900 dark:text-white">Historique suivi : </span>
                <span className="text-slate-700 dark:text-slate-300">{selectedReferral.observationsSuivi}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Ajouter une note de suivi / accusé de réception interministériel
                </label>
                <SpeechDictationButton size="xs" iconOnly onTranscript={t => setStatusNote(prev => (prev ? `${prev} ${t}` : t))} />
              </div>
              <input
                type="text"
                value={statusNote}
                onChange={e => setStatusNote(e.target.value)}
                placeholder="Ex: Réf. accusé réception DREC ou date de convocation..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <div className="flex flex-wrap gap-2 pt-2">
                {(['VISE_ETAB_ICEP', 'TRANSMIS_MINISTERE', 'PRIS_EN_CHARGE', 'COMPLEMENT_REQUIS', 'CLOTURE_SUIVI'] as StatutReferencement[]).map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      const next = EsuReferralStorageService.updateReferralStatus(selectedReferral.id, st, statusNote, currentUser);
                      setReferrals(next);
                      const updatedItem = next.find(x => x.id === selectedReferral.id) || null;
                      setSelectedReferral(updatedItem);
                      setStatusNote('');
                      notify(`Statut mis à jour : ${STATUT_LABELS[st]}`);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      selectedReferral.statut === st
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {STATUT_LABELS[st]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleExportSingleBordereau(selectedReferral)}
                className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                Télécharger Bordereau PDF Scellé
              </button>
              <button
                type="button"
                onClick={() => setSelectedReferral(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
