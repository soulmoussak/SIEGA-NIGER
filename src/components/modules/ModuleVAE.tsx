// Module Validation des Acquis de l'Expérience (VAE) - SIGEA Niger
// Permet aux professionnels de l'éducation de soumettre un dossier de preuves
// pour valider des compétences pédagogiques ou administratives acquises sur le terrain
// Avec interface d'évaluation pour les jurys académiques (DFPC / MEN)

import React, { useState, useMemo } from 'react';
import {
  Award,
  BookOpen,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  UploadCloud,
  Users,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Sparkles,
  ShieldCheck,
  Send,
  PlusCircle,
  FileCheck,
  Building2,
  Calendar,
  ChevronRight,
  GraduationCap,
  Scale,
  Download,
  Printer,
  ExternalLink
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';

export type StatutDossierVAE = 'RECEVABILITE_EN_COURS' | 'DOSSIER_COMPLET' | 'CONVOCATION_JURY' | 'VALIDATION_TOTALE' | 'VALIDATION_PARTIELLE' | 'NON_VALIDE';
export type DomaineCompetenceVAE = 'DIDACTIQUE_PEDAGOGIQUE' | 'ADMINISTRATION_SCOLAIRE' | 'INTENDANCE_FINANCIERE' | 'INSPECTION_SUPERVISION' | 'PSYCHOPEDAGOGIE';

export interface DossierVAE {
  id: string;
  matriculeCandidat: string;
  nomComplet: string;
  corpsActuel: string;
  etablissement: string;
  region: string;
  anneesExperience: number;
  certificationVisee: string;
  domaine: DomaineCompetenceVAE;
  dateDepot: string;
  statut: StatutDossierVAE;
  piecesJointes: Array<{ nom: string; tailleKo: number; type: string }>;
  synthesePratique: string;
  evaluationJury?: {
    dateDeliberation: string;
    presidentJury: string;
    noteMoyenne20: number;
    avis: 'VALIDATION_TOTALE' | 'VALIDATION_PARTIELLE' | 'AJOURNEMENT';
    competencesValidees: string[];
    recommandations: string;
    pvReference: string;
  };
}

interface ModuleVAEProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleVAE: React.FC<ModuleVAEProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'DOSSIERS' | 'ESPACE_JURY' | 'REFERENTIEL' | 'REGISTRE_DIPLOMES'>('DOSSIERS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatut, setSelectedStatut] = useState<string>('TOUS');
  const [selectedDomaine, setSelectedDomaine] = useState<string>('TOUS');

  // Modals & sélection
  const [isNewDossierModalOpen, setIsNewDossierModalOpen] = useState(false);
  const [selectedDossierPourEvaluation, setSelectedDossierPourEvaluation] = useState<DossierVAE | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'vae_jury') setActiveTab('ESPACE_JURY');
    else if (activeSubModule === 'vae_referentiel') setActiveTab('REFERENTIEL');
    else if (activeSubModule === 'vae_certifs') setActiveTab('REGISTRE_DIPLOMES');
    else if (activeSubModule === 'vae_dossiers') setActiveTab('DOSSIERS');
  }, [activeSubModule]);

  // Base d'exemples de dossiers VAE du Ministère
  const [dossiers, setDossiers] = useState<DossierVAE[]>([
    {
      id: 'VAE-2026-001',
      matriculeCandidat: 'ENS-NER-4821',
      nomComplet: 'M. Oumarou Abdoulaye',
      corpsActuel: 'Instituteur Adjoint (12 ans d\'ancienneté)',
      etablissement: 'École Primaire Sarando Goudel (Tillabéri)',
      region: 'Tillabéri',
      anneesExperience: 12,
      certificationVisee: 'Certificat d\'Aptitude Pédagogique (CAP) - Équivalence Pleine',
      domaine: 'DIDACTIQUE_PEDAGOGIQUE',
      dateDepot: '12/01/2026',
      statut: 'VALIDATION_TOTALE',
      piecesJointes: [
        { nom: 'Livret1_Recevabilite_SIGEA.pdf', tailleKo: 420, type: 'PDF' },
        { nom: 'Portfolio_Sequences_Didactiques.pdf', tailleKo: 1250, type: 'PDF' },
        { nom: 'Rapports_Inspections_CAPED.pdf', tailleKo: 890, type: 'PDF' }
      ],
      synthesePratique: 'Pratique de 12 ans en classe multigrades (CI/CP et CM1/CM2) en milieu rural difficile. Conception de matériel didactique à partir de matériaux locaux et encadrement de 6 élèves-maîtres stagiaires de l\'ENI.',
      evaluationJury: {
        dateDeliberation: '14/02/2026',
        presidentJury: 'Inspecteur Général IGS Mamane Lawan',
        noteMoyenne20: 17.5,
        avis: 'VALIDATION_TOTALE',
        competencesValidees: ['Gestion de classe multigrade', 'Didactique du bilinguisme français/haoussa', 'Évaluation formative'],
        recommandations: 'Validation pleine et entière sans réserve. Candidat recommandé pour le vivier de tuteurs académiques.',
        pvReference: 'PV-VAE-DFPC-2026-042'
      }
    },
    {
      id: 'VAE-2026-002',
      matriculeCandidat: 'ADM-NER-9214',
      nomComplet: 'Mme Fatouma Ibrahim',
      corpsActuel: 'Secrétaire d\'Intendance (8 ans d\'expérience)',
      etablissement: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      anneesExperience: 8,
      certificationVisee: 'Brevet Professionnel d\'Administration et Gestion Scolaire (BPAGS)',
      domaine: 'INTENDANCE_FINANCIERE',
      dateDepot: '25/01/2026',
      statut: 'CONVOCATION_JURY',
      piecesJointes: [
        { nom: 'Bilan_Comptable_COGES_2024_2025.pdf', tailleKo: 1100, type: 'PDF' },
        { nom: 'Attestation_Ordonnancement_Proviseur.pdf', tailleKo: 340, type: 'PDF' }
      ],
      synthesePratique: 'Gestion budgétaire de l\'internat et de la cantine scolaire (850 rationnaires). Clôture annuelle sans rejet de la Cour des Comptes et gestion de stock dématérialisée sous SIGEA.',
    },
    {
      id: 'VAE-2026-003',
      matriculeCandidat: 'ENS-NER-3309',
      nomComplet: 'M. Harouna Soumaila',
      corpsActuel: 'Professeur Contractuel de Collège (Sciences Physiques)',
      etablissement: 'CEG Agadez 2',
      region: 'Agadez',
      anneesExperience: 9,
      certificationVisee: 'Certificat d\'Aptitude au Professorat de l\'Enseignement Secondaire (CAPES)',
      domaine: 'DIDACTIQUE_PEDAGOGIQUE',
      dateDepot: '04/02/2026',
      statut: 'DOSSIER_COMPLET',
      piecesJointes: [
        { nom: 'Projet_Laboratoire_Solaire_Kolibri.pdf', tailleKo: 980, type: 'PDF' },
        { nom: 'Fiches_Travaux_Pratiques_Sciences.pdf', tailleKo: 760, type: 'PDF' }
      ],
      synthesePratique: 'Conception de kits d\'expérimentation scientifique nomades pour les collèges sahariens. Organisation des olympiades régionales des sciences à Agadez.',
    }
  ]);

  // Filtres
  const dossiersFiltres = useMemo(() => {
    return dossiers.filter(d => {
      const matchSearch = d.nomComplet.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          d.matriculeCandidat.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          d.etablissement.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatut = selectedStatut === 'TOUS' || d.statut === selectedStatut;
      const matchDomaine = selectedDomaine === 'TOUS' || d.domaine === selectedDomaine;
      return matchSearch && matchStatut && matchDomaine;
    });
  }, [dossiers, searchQuery, selectedStatut, selectedDomaine]);

  // Formulaire nouveau dossier
  const [nouveauDossier, setNouveauDossier] = useState({
    nomComplet: currentUser.prenom + ' ' + currentUser.nom,
    matriculeCandidat: currentUser.matricule || 'ENS-NER-2026-001',
    corpsActuel: currentUser.roleLibelle,
    etablissement: currentUser.structureNom || 'Établissement Pilote',
    region: currentUser.region || 'Niamey',
    anneesExperience: 5,
    certificationVisee: 'Certificat d\'Aptitude Pédagogique (CAP)',
    domaine: 'DIDACTIQUE_PEDAGOGIQUE' as DomaineCompetenceVAE,
    synthesePratique: ''
  });

  const handleCreerDossier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nouveauDossier.synthesePratique.trim()) {
      showToast('Veuillez renseigner la synthèse de votre pratique professionnelle.');
      return;
    }

    const cree: DossierVAE = {
      id: `VAE-2026-00${dossiers.length + 1}`,
      matriculeCandidat: nouveauDossier.matriculeCandidat,
      nomComplet: nouveauDossier.nomComplet,
      corpsActuel: nouveauDossier.corpsActuel,
      etablissement: nouveauDossier.etablissement,
      region: nouveauDossier.region,
      anneesExperience: Number(nouveauDossier.anneesExperience),
      certificationVisee: nouveauDossier.certificationVisee,
      domaine: nouveauDossier.domaine,
      dateDepot: new Date().toLocaleDateString('fr-FR'),
      statut: 'RECEVABILITE_EN_COURS',
      piecesJointes: [
        { nom: 'Livret1_Recevabilite_Depose.pdf', tailleKo: 540, type: 'PDF' },
        { nom: 'Preuves_Pratiques_Terrain.pdf', tailleKo: 870, type: 'PDF' }
      ],
      synthesePratique: nouveauDossier.synthesePratique
    };

    setDossiers([cree, ...dossiers]);
    setIsNewDossierModalOpen(false);
    showToast('Votre dossier VAE a été enregistré et transmis à la Direction de la Formation (DFPC).');
  };

  // Enregistrer évaluation du jury
  const handleEnregistrerDeliberation = (avis: 'VALIDATION_TOTALE' | 'VALIDATION_PARTIELLE' | 'AJOURNEMENT', note: number, recommandations: string) => {
    if (!selectedDossierPourEvaluation) return;

    const statutNouveau: StatutDossierVAE = avis === 'VALIDATION_TOTALE' ? 'VALIDATION_TOTALE' :
                                           avis === 'VALIDATION_PARTIELLE' ? 'VALIDATION_PARTIELLE' : 'NON_VALIDE';

    const miseAJour = dossiers.map(d => {
      if (d.id === selectedDossierPourEvaluation.id) {
        return {
          ...d,
          statut: statutNouveau,
          evaluationJury: {
            dateDeliberation: new Date().toLocaleDateString('fr-FR'),
            presidentJury: currentUser.prenom + ' ' + currentUser.nom + ' (Jury Académique VAE)',
            noteMoyenne20: note,
            avis,
            competencesValidees: ['Maîtrise du référentiel', 'Analyse réflexive de la pratique', 'Impact sur les apprentissages'],
            recommandations,
            pvReference: `PV-VAE-JURY-${new Date().getFullYear()}-${d.id.slice(-3)}`
          }
        };
      }
      return d;
    });

    setDossiers(miseAJour);
    setSelectedDossierPourEvaluation(null);
    showToast(`Délibération enregistrée avec succès : ${avis} pour le candidat.`);
  };

  // Export Attestation VAE PDF
  const handleExportAttestationVae = async (dossier: DossierVAE) => {
    await MinisterialPdfSecurityService.generateSecurePdf({
      titre: 'ATTESTATION OFFICIELLE DE VALIDATION DES ACQUIS DE L\'EXPÉRIENCE (VAE)',
      referenceActe: dossier.evaluationJury?.pvReference || `VAE-CERTIF-${dossier.id}`,
      signataireNom: dossier.evaluationJury?.presidentJury || 'Président du Jury Académique DFPC',
      signataireTitre: 'Direction de la Formation Professionnelle et Continue (DFPC) · MEN Niger',
      dateEmission: new Date().toISOString().split('T')[0],
      classificationNiveau: 'OFFICIEL_CABINET',
      entiteEmettrice: 'Ministère de l\'Éducation Nationale / DFPC',
      resumeContenu: `Attestation d'homologation de compétences pédagogiques et professionnelles délivrée à ${dossier.nomComplet} (Matricule: ${dossier.matriculeCandidat}), validant ${dossier.certificationVisee} avec la mention ${dossier.evaluationJury?.avis || 'VALIDATION'}.`,
      donneesTableau: {
        colonnes: ['Domaine Audité', 'Années Pratique', 'Décision du Jury', 'Note'],
        lignes: [
          [dossier.domaine, `${dossier.anneesExperience} ans`, dossier.evaluationJury?.avis || 'VALIDÉ', `${dossier.evaluationJury?.noteMoyenne20 || 16}/20`]
        ]
      }
    });
    showToast('Attestation officielle VAE avec scellé républicain générée !');
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="FORMATION_CONTINUE"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Validation des Acquis de l'Expérience (VAE) & Jurys Académiques"
      />

      {/* En-tête officiel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 font-mono">
                TITRE III · LOI 98-12 & ARRÊTÉ N° 0117 / MEN
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                PROMOTION AU MÉRITE & VALORISATION TERRAIN
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Award className="w-7 h-7 text-amber-600" />
              Validation des Acquis de l'Expérience (VAE)
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Dispositif officiel permettant aux enseignants et personnels administratifs de transformer leurs années de pratique en classe et en milieu rural en diplômes et équivalences de grades académiques reconnus.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsNewDossierModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Déposer un Dossier VAE</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-medium text-amber-800 block">Dossiers Déposés</span>
            <div className="text-xl font-black text-amber-900 mt-0.5">{dossiers.length} Candidats</div>
            <span className="text-[10px] text-amber-700">Session académique 2026</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-medium text-emerald-800 block">Validations Totales</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">
              {dossiers.filter(d => d.statut === 'VALIDATION_TOTALE').length} Homologués
            </div>
            <span className="text-[10px] text-emerald-700">Équivalence pleine délivrée</span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-medium text-blue-800 block">Jurys Délibérés</span>
            <div className="text-xl font-black text-blue-900 mt-0.5">8 Jurys DREN</div>
            <span className="text-[10px] text-blue-700">Commission DFPC active</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-medium text-purple-800 block">Taux de Réussite</span>
            <div className="text-xl font-black text-purple-900 mt-0.5">87.5%</div>
            <span className="text-[10px] text-purple-700">Conforme référentiel DFPC</span>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">✕</button>
        </div>
      )}

      {/* Barre d'onglets */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('DOSSIERS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'DOSSIERS'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>1. Dossiers Candidats ({dossiersFiltres.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ESPACE_JURY')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ESPACE_JURY'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Scale className="w-4 h-4 text-purple-700" />
          <span>2. Espace Délibération du Jury Académique</span>
        </button>

        <button
          onClick={() => setActiveTab('REFERENTIEL')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'REFERENTIEL'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>3. Référentiel des Compétences Homologuées</span>
        </button>

        <button
          onClick={() => setActiveTab('REGISTRE_DIPLOMES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'REGISTRE_DIPLOMES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>4. Registre des Certifications & Attestations VAE</span>
        </button>
      </div>

      {/* --- ONGLET 1: DOSSIERS CANDIDATS --- */}
      {activeTab === 'DOSSIERS' && (
        <div className="space-y-4">
          {/* Filtres */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Rechercher par nom, matricule ou école..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <select
                value={selectedStatut}
                onChange={(e) => setSelectedStatut(e.target.value)}
                className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="TOUS">Tous les Statuts</option>
                <option value="RECEVABILITE_EN_COURS">Recevabilité en cours</option>
                <option value="DOSSIER_COMPLET">Dossier complet (Prêt jury)</option>
                <option value="CONVOCATION_JURY">Convoqué devant le jury</option>
                <option value="VALIDATION_TOTALE">Validation Totale</option>
                <option value="VALIDATION_PARTIELLE">Validation Partielle</option>
              </select>
            </div>

            <div>
              <select
                value={selectedDomaine}
                onChange={(e) => setSelectedDomaine(e.target.value)}
                className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="TOUS">Tous les Domaines</option>
                <option value="DIDACTIQUE_PEDAGOGIQUE">Didactique & Pédagogie</option>
                <option value="ADMINISTRATION_SCOLAIRE">Administration Scolaire</option>
                <option value="INTENDANCE_FINANCIERE">Intendance & Gestion</option>
              </select>
            </div>
          </div>

          {/* Liste des dossiers */}
          <div className="space-y-3">
            {dossiersFiltres.map((dossier) => (
              <div
                key={dossier.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-amber-400 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">{dossier.id}</span>
                    <span className="font-bold text-sm text-slate-900">{dossier.nomComplet}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      dossier.statut === 'VALIDATION_TOTALE' ? 'bg-emerald-100 text-emerald-800' :
                      dossier.statut === 'VALIDATION_PARTIELLE' ? 'bg-blue-100 text-blue-800' :
                      dossier.statut === 'CONVOCATION_JURY' ? 'bg-purple-100 text-purple-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {dossier.statut.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                    <span>Matricule : <strong>{dossier.matriculeCandidat}</strong></span>
                    <span>Poste : {dossier.corpsActuel}</span>
                    <span>Établissement : {dossier.etablissement} ({dossier.region})</span>
                  </div>

                  <p className="text-xs text-amber-900 font-semibold mt-1">
                    Certification visée : {dossier.certificationVisee} · Ancienneté : {dossier.anneesExperience} ans
                  </p>

                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {dossier.synthesePratique}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2 self-end md:self-auto shrink-0">
                  <button
                    onClick={() => setSelectedDossierPourEvaluation(dossier)}
                    className="px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                    <span>Consulter Preuves</span>
                  </button>

                  {dossier.evaluationJury && (
                    <button
                      onClick={() => handleExportAttestationVae(dossier)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Attestation VAE</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2: ESPACE JURY ACADÉMIQUE --- */}
      {activeTab === 'ESPACE_JURY' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-4 h-4 text-purple-700" />
                Commission Académique de Délibération VAE (DFPC / IGS)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Évaluation collégiale des compétences acquises sur le terrain selon la grille républicaine d'équivalence.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
              Session d'Harmonisation Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {dossiers.map((d) => (
              <div key={d.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-slate-500">{d.id}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      d.statut === 'VALIDATION_TOTALE' ? 'bg-emerald-100 text-emerald-800' :
                      d.statut === 'CONVOCATION_JURY' ? 'bg-purple-100 text-purple-800' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {d.statut}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900">{d.nomComplet}</h4>
                  <p className="text-[11px] text-slate-600">{d.certificationVisee}</p>
                  <p className="text-[10px] text-slate-500">{d.etablissement} · {d.anneesExperience} ans terrain</p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    {d.evaluationJury ? `Note: ${d.evaluationJury.noteMoyenne20}/20` : 'En attente'}
                  </span>
                  <button
                    onClick={() => setSelectedDossierPourEvaluation(d)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-purple-700 hover:bg-purple-800 text-white cursor-pointer"
                  >
                    Délibérer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 3: RÉFÉRENTIEL DES COMPÉTENCES HOMOLOGUÉES --- */}
      {activeTab === 'REFERENTIEL' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-700" />
            Référentiel National des Compétences Éducatives VAE (DFPC Niger)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <h4 className="font-bold text-amber-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Domaine 1 : Pédagogie Fondamentale & Multigrade
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Gestion autonome de classes à effectifs pléthoriques (60+ élèves).</li>
                <li>Conception d’outils didactiques de remédiation en zones sahariennes et nomades.</li>
                <li>Mise en œuvre du bilinguisme précoce (langues nationales Haoussa/Zarma/Tamasheq).</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <h4 className="font-bold text-amber-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Domaine 2 : Administration & Gouvernance d’Établissement
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Animation des Comités de Gestion des Établissements Scolaires (COGES).</li>
                <li>Planification logistique de cantines scolaires d'urgence et sécurité WASH.</li>
                <li>Maintien de la scolarisation des jeunes filles en milieu rural isolé.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 4: REGISTRE DES DIPLÔMES ET ATTESTATIONS --- */}
      {activeTab === 'REGISTRE_DIPLOMES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-emerald-700" />
                Registre des Certifications VAE Homologuées (Arrêté 0117/MEN)
              </h3>
              <p className="text-xs text-slate-500">Traçabilité inaltérable avec numéro de PV officiel et signature WORM</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Réf PV</th>
                  <th className="p-3">Titulaire</th>
                  <th className="p-3">Certification</th>
                  <th className="p-3">Décision Jury</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dossiers.filter(d => d.evaluationJury).map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-700">{d.evaluationJury?.pvReference}</td>
                    <td className="p-3 font-semibold text-slate-900">{d.nomComplet}</td>
                    <td className="p-3 text-slate-600">{d.certificationVisee}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {d.evaluationJury?.avis}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{d.evaluationJury?.dateDeliberation}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleExportAttestationVae(d)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] cursor-pointer"
                      >
                        Télécharger PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Nouveau Dossier VAE */}
      {isNewDossierModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                Soumission d'un Dossier de VAE Professionnelle
              </h3>
              <button onClick={() => setIsNewDossierModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreerDossier} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom & Prénom</label>
                  <input
                    type="text"
                    value={nouveauDossier.nomComplet}
                    onChange={(e) => setNouveauDossier({ ...nouveauDossier, nomComplet: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Matricule MEN</label>
                  <input
                    type="text"
                    value={nouveauDossier.matriculeCandidat}
                    onChange={(e) => setNouveauDossier({ ...nouveauDossier, matriculeCandidat: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Années de Service</label>
                  <input
                    type="number"
                    min="3"
                    max="40"
                    value={nouveauDossier.anneesExperience}
                    onChange={(e) => setNouveauDossier({ ...nouveauDossier, anneesExperience: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région</label>
                  <input
                    type="text"
                    value={nouveauDossier.region}
                    onChange={(e) => setNouveauDossier({ ...nouveauDossier, region: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Domaine de Compétence</label>
                  <select
                    value={nouveauDossier.domaine}
                    onChange={(e) => setNouveauDossier({ ...nouveauDossier, domaine: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  >
                    <option value="DIDACTIQUE_PEDAGOGIQUE">Pédagogie & Didactique</option>
                    <option value="ADMINISTRATION_SCOLAIRE">Administration Scolaire</option>
                    <option value="INTENDANCE_FINANCIERE">Intendance & Gestion</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Certification ou Diplôme Visé</label>
                <input
                  type="text"
                  value={nouveauDossier.certificationVisee}
                  onChange={(e) => setNouveauDossier({ ...nouveauDossier, certificationVisee: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Synthèse de votre Pratique & Expérience de Terrain</label>
                <textarea
                  rows={4}
                  placeholder="Décrivez vos responsabilités, innovations pédagogiques, encadrement d'élèves ou gestion d'établissement..."
                  value={nouveauDossier.synthesePratique}
                  onChange={(e) => setNouveauDossier({ ...nouveauDossier, synthesePratique: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
                <span className="font-bold block mb-0.5">Pièces à fournir après recevabilité :</span>
                Livret 1 officiel, rapports d'inspection pédagogique, états de service certifiés par la DREN et portfolio d'activités concrètes.
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewDossierModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Transmettre à la DFPC
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Évaluation / Délibération Jury */}
      {selectedDossierPourEvaluation && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-5 h-5 text-purple-700" />
                Délibération du Jury Académique VAE
              </h3>
              <button onClick={() => setSelectedDossierPourEvaluation(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">{selectedDossierPourEvaluation.nomComplet} ({selectedDossierPourEvaluation.matriculeCandidat})</div>
                <div className="text-slate-600">Diplôme visé : <strong>{selectedDossierPourEvaluation.certificationVisee}</strong></div>
                <div className="text-slate-500">Expérience : {selectedDossierPourEvaluation.anneesExperience} ans à {selectedDossierPourEvaluation.etablissement}</div>
              </div>

              <div>
                <span className="font-bold text-slate-800 block mb-1">Synthèse de la pratique soumise :</span>
                <p className="p-3 bg-slate-50 rounded-lg text-slate-700 text-[11px] leading-relaxed">
                  {selectedDossierPourEvaluation.synthesePratique}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-800 block">Verdict de la commission de délibération :</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => handleEnregistrerDeliberation('VALIDATION_TOTALE', 17, 'Compétences de terrain entièrement attestées sans réserve.')}
                    className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-center cursor-pointer"
                  >
                    Validation Totale (100%)
                  </button>
                  <button
                    onClick={() => handleEnregistrerDeliberation('VALIDATION_PARTIELLE', 13, 'Validation avec obligation de suivre un module complémentaire de 30h.')}
                    className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-900 font-bold text-center cursor-pointer"
                  >
                    Validation Partielle
                  </button>
                  <button
                    onClick={() => handleEnregistrerDeliberation('AJOURNEMENT', 9, 'Expérience insuffisante dans le domaine de la remédiation bilingue.')}
                    className="p-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 font-bold text-center cursor-pointer"
                  >
                    Ajournement
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedDossierPourEvaluation(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer text-xs"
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
