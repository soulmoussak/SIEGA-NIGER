/**
 * SIGEA-MEN Niger - Module 'Direction des Partenariats Public-Privé' (DPPP)
 * Suivi contractuel des conventions de financement,
 * Évaluation de l'impact socio-éducatif des projets portés par les ONG et partenaires privés,
 * Workflow de reporting mensuel avec validation hiérarchique officielle (ONG -> DREN -> DPPP -> SG),
 * Délégation de tâches de suivi à des agents subordonnés avec validation hiérarchique par étapes,
 * et Export PDF personnalisé pour l'impression de la fiche récapitulative officielle.
 */

import React, { useState, useEffect } from 'react';
import {
  Handshake,
  FileCheck2,
  TrendingUp,
  Building2,
  DollarSign,
  Users,
  Award,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  Download,
  Calendar,
  Send,
  Eye,
  Sparkles,
  MapPin,
  X,
  FileText,
  UserCheck,
  ShieldCheck,
  Check,
  Briefcase,
  Printer
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { SIGEAUser } from '../../../types/sigea';
import {
  DPPPService,
  ConventionPartenariatPPP,
  RapportMensuelPPP,
  StatistiqueConsolideePPP,
  TacheDelegationSuiviPPP
} from '../../../services/dpppService';

interface ModuleDirectionPPPProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleDirectionPPP: React.FC<ModuleDirectionPPPProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'CONVENTIONS' | 'REPORTING_MENSUEL' | 'DELEGATION_TACHES' | 'IMPACT_SOCIO_EDUCATIF'>('CONVENTIONS');

  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('conv') || activeSubModule.includes('contrat')) {
      setActiveTab('CONVENTIONS');
    } else if (activeSubModule.includes('rapport') || activeSubModule.includes('reporting') || activeSubModule.includes('mensuel')) {
      setActiveTab('REPORTING_MENSUEL');
    } else if (activeSubModule.includes('delegat') || activeSubModule.includes('tache') || activeSubModule.includes('subordonne')) {
      setActiveTab('DELEGATION_TACHES');
    } else if (activeSubModule.includes('impact') || activeSubModule.includes('eval') || activeSubModule.includes('score')) {
      setActiveTab('IMPACT_SOCIO_EDUCATIF');
    }
  }, [activeSubModule]);

  // Données principales
  const [conventions, setConventions] = useState<ConventionPartenariatPPP[]>(() =>
    DPPPService.getConventions()
  );
  const [rapports, setRapports] = useState<RapportMensuelPPP[]>(() =>
    DPPPService.getRapportsMensuels()
  );
  const [taches, setTaches] = useState<TacheDelegationSuiviPPP[]>(() =>
    DPPPService.getTachesDelegation()
  );
  const [stats, setStats] = useState<StatistiqueConsolideePPP>(() =>
    DPPPService.getStatistiquesConsolidees()
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypePartenaire, setSelectedTypePartenaire] = useState('TOUS');
  const [filterStatutTache, setFilterStatutTache] = useState<string>('TOUS');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modales
  const [showNouvelleConventionModal, setShowNouvelleConventionModal] = useState(false);
  const [showNouveauRapportModal, setShowNouveauRapportModal] = useState(false);
  const [showNouvelleTacheModal, setShowNouvelleTacheModal] = useState(false);
  const [selectedConventionDetails, setSelectedConventionDetails] = useState<ConventionPartenariatPPP | null>(null);

  // Modal Soumission Rapport de Tâche
  const [tacheEnRapport, setTacheEnRapport] = useState<TacheDelegationSuiviPPP | null>(null);
  const [rapportMissionContenu, setRapportMissionContenu] = useState('');

  // Modal Validation Hiérarchique de Tâche
  const [tacheAValider, setTacheAValider] = useState<TacheDelegationSuiviPPP | null>(null);
  const [visaCommentaire, setVisaCommentaire] = useState('');
  const [scoreQualite, setScoreQualite] = useState(90);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // Formulaire Nouvelle Convention
  const [nouvelleConv, setNouvelleConv] = useState({
    titreConvention: '',
    typePartenaire: 'ONG_INTERNATIONALE' as const,
    partenaireNom: '',
    montantTotalFcfa: 150000000,
    montantDecaisseFcfa: 50000000,
    dateFinPrevue: '2027-12-31',
    regionsImpactees: 'Niamey, Dosso',
    etablissementsBeneficiaires: 'CEG 1, CES Franco-Arabe',
    elevesImpactes: 3000,
    dontFillesPct: 55
  });

  const handleCreateConvention = (e: React.FormEvent) => {
    e.preventDefault();
    const created: ConventionPartenariatPPP = {
      id: `PPP-${Date.now()}`,
      codeConvention: `CONV-DPPP-${Math.floor(Math.random() * 900 + 100)}`,
      titreConvention: nouvelleConv.titreConvention,
      typePartenaire: nouvelleConv.typePartenaire,
      partenaireNom: nouvelleConv.partenaireNom,
      montantTotalFcfa: Number(nouvelleConv.montantTotalFcfa),
      montantDecaisseFcfa: Number(nouvelleConv.montantDecaisseFcfa),
      tauxDecaissementPct: Math.round((Number(nouvelleConv.montantDecaisseFcfa) / Number(nouvelleConv.montantTotalFcfa)) * 100),
      dateSignature: new Date().toISOString().split('T')[0],
      dateFinPrevue: nouvelleConv.dateFinPrevue,
      etablissementsBeneficiaires: nouvelleConv.etablissementsBeneficiaires.split(',').map(s => s.trim()),
      regionsImpactees: nouvelleConv.regionsImpactees.split(',').map(s => s.trim()),
      voletsIntervention: ['INFRASTRUCTURES_SOLAIRES', 'FORMATION_ENSEIGNANTS'],
      statutConvention: 'SIGNEE_ACTIVE',
      responsableDpppSuivi: `${currentUser.prenom} ${currentUser.nom} (DPPP)`,
      impactSocioEducatif: {
        elevesBeneficiairesDirects: Number(nouvelleConv.elevesImpactes),
        dontFillesPct: Number(nouvelleConv.dontFillesPct),
        sallesConstruitesOuEquipees: 10,
        manuelsFournis: 1500,
        tauxReussiteExamensApresProjetPct: 80.0,
        reductionTauxAbandonPct: 15.0
      }
    };

    DPPPService.ajouterConvention(created);
    setConventions(DPPPService.getConventions());
    setStats(DPPPService.getStatistiquesConsolidees());
    setShowNouvelleConventionModal(false);
    showToast(`Convention ${created.codeConvention} enregistrée et scellée dans le référentiel DPPP !`);
  };

  // Formulaire Nouvelle Délégation de Tâche
  const [nouvelleTache, setNouvelleTache] = useState({
    conventionId: '',
    intituleTache: '',
    descriptionMission: '',
    agentSubordonneNom: 'M. Idrissa Moussa',
    agentSubordonneRole: 'Inspecteur Technique DREN / Point Focal PPP',
    echeanceDate: '2026-04-15',
    priorite: 'HAUTE' as const,
    livrableAttendu: 'Rapport de mission d\'inspection in situ avec procès-verbal visé par le COGES'
  });

  const handleCreerTache = (e: React.FormEvent) => {
    e.preventDefault();
    const conv = conventions.find(c => c.id === nouvelleTache.conventionId) || conventions[0];
    const created: TacheDelegationSuiviPPP = {
      id: `TSK-${Date.now()}`,
      codeTache: `TSK-DPPP-${Math.floor(Math.random() * 900 + 100)}`,
      conventionId: conv ? conv.id : 'PPP-GEN',
      codeConvention: conv ? conv.codeConvention : 'CONV-DPPP',
      titreConvention: conv ? conv.titreConvention : 'Convention PPP Générale',
      partenaireNom: conv ? conv.partenaireNom : 'Partenaire',
      intituleTache: nouvelleTache.intituleTache,
      descriptionMission: nouvelleTache.descriptionMission,
      agentSubordonneNom: nouvelleTache.agentSubordonneNom,
      agentSubordonneRole: nouvelleTache.agentSubordonneRole,
      superieurHierarchiqueNom: `${currentUser.prenom} ${currentUser.nom} (Supérieur Hiérarchique · DPPP)`,
      dateDelegation: new Date().toISOString().split('T')[0],
      echeanceDate: nouvelleTache.echeanceDate,
      priorite: nouvelleTache.priorite,
      statut: 'DELEGUEE',
      livrableAttendu: nouvelleTache.livrableAttendu
    };

    DPPPService.creerTacheDelegation(created);
    setTaches(DPPPService.getTachesDelegation());
    setShowNouvelleTacheModal(false);
    showToast(`Tâche ${created.codeTache} formellement déléguée à ${created.agentSubordonneNom} !`);
  };

  // Soumission du rapport de mission par le subordonné
  const handleSoumettreRapportMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tacheEnRapport) return;
    const updated = DPPPService.soumettreRapportTache(tacheEnRapport.id, rapportMissionContenu);
    if (updated) {
      setTaches(DPPPService.getTachesDelegation());
      setTacheEnRapport(null);
      setRapportMissionContenu('');
      showToast(`Rapport de mission soumis avec succès. Transmis pour validation hiérarchique supérieure.`);
    }
  };

  // Validation hiérarchique par le supérieur
  const handleValiderParHierarchie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tacheAValider) return;
    const updated = DPPPService.validerTacheHierarchie(
      tacheAValider.id,
      `${currentUser.prenom} ${currentUser.nom}`,
      visaCommentaire,
      Number(scoreQualite)
    );
    if (updated) {
      setTaches(DPPPService.getTachesDelegation());
      setTacheAValider(null);
      setVisaCommentaire('');
      showToast(`Tâche ${updated.codeTache} officiellement homologuée avec visa hiérarchique (Score : ${scoreQualite}/100) !`);
    }
  };

  // Clôture finale de la tâche
  const handleCloturerTache = (id: string) => {
    const updated = DPPPService.cloturerTache(id);
    if (updated) {
      setTaches(DPPPService.getTachesDelegation());
      showToast(`Tâche ${updated.codeTache} définitivement clôturée et archivée au dossier contractuel.`);
    }
  };

  // Avancement de validation hiérarchique d'un rapport mensuel
  const handleAvancerRapport = (rapportId: string) => {
    const updated = DPPPService.avancerWorkflowRapport(
      rapportId,
      `${currentUser.prenom} ${currentUser.nom}`,
      currentUser.roleLibelle
    );
    if (updated) {
      setRapports(DPPPService.getRapportsMensuels());
      setStats(DPPPService.getStatistiquesConsolidees());
      showToast(`Rapport certifié et transmis au palier suivant : ${updated.statutWorkflow.replace(/_/g, ' ')}`);
    }
  };

  // EXPORT PDF OFFICIEL D'UNE CONVENTION SIGNÉE
  const handleExportPdfConvention = (conv: ConventionPartenariatPPP) => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Bandeau tricolore de la République du Niger (Orange, Blanc, Vert)
    doc.setFillColor(224, 86, 36); // Orange Niger #E05624
    doc.rect(0, 0, pageWidth, 4, 'F');
    doc.setFillColor(255, 255, 255); // Blanc
    doc.rect(0, 4, pageWidth, 2, 'F');
    doc.setFillColor(14, 159, 110); // Vert Niger #0E9F6E
    doc.rect(0, 6, pageWidth, 4, 'F');

    // En-tête officiel
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('RÉPUBLIQUE DU NIGER', 20, 20);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.text('Fraternité - Travail - Progrès', 20, 24);
    doc.text('MINISTÈRE DE L\'ÉDUCATION NATIONALE', 20, 28);
    doc.setFont('helvetica', 'bold');
    doc.text('DIRECTION DES PARTENARIATS PUBLIC-PRIVÉ (DPPP)', 20, 32);

    // Côté droit: Référence & Horodatage
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Réf : ${conv.codeConvention}`, pageWidth - 20, 20, { align: 'right' });
    doc.text(`Date d'émission : ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - 20, 25, { align: 'right' });
    doc.text('Certifié WORM · Traçabilité Intègre', pageWidth - 20, 30, { align: 'right' });

    // Filet de séparation
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.4);
    doc.line(20, 36, pageWidth - 20, 36);

    // Titre du document dans cartouche émeraude/teal
    doc.setFillColor(15, 118, 110); // Teal 700
    doc.roundedRect(20, 40, pageWidth - 40, 13, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('FICHE OFFICIELLE D\'ÉTAT D\'AVANCEMENT DE CONVENTION PPP', pageWidth / 2, 48, { align: 'center' });

    // Section 1: Identification de la convention
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.text('1. IDENTIFICATION DU PROTOCOLE & CADRE PARTENARIAL', 20, 60);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`• Titre officiel du projet : ${conv.titreConvention}`, 25, 66);
    doc.text(`• Partenaire signataire : ${conv.partenaireNom} (${conv.typePartenaire.replace(/_/g, ' ')})`, 25, 72);
    doc.text(`• Période de validité : du ${conv.dateSignature} au ${conv.dateFinPrevue}`, 25, 78);
    doc.text(`• Statut d'exécution : ${conv.statutConvention.replace(/_/g, ' ')}`, 25, 84);
    doc.text(`• Responsable référent DPPP : ${conv.responsableDpppSuivi}`, 25, 90);

    // Section 2: Données Financières & Décaissements
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('2. SITUATION FINANCIÈRE & DÉCAISSEMENTS DES FONDS', 20, 100);

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(20, 104, pageWidth - 40, 26, 2, 2, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(20, 104, pageWidth - 40, 26, 2, 2, 'S');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text('Montant Total Engagé :', 25, 111);
    doc.setFont('helvetica', 'bold');
    doc.text(`${conv.montantTotalFcfa.toLocaleString('fr-FR')} FCFA (${(conv.montantTotalFcfa / 1000000).toFixed(1)} M)`, 85, 111);

    doc.setFont('helvetica', 'normal');
    doc.text('Montant Décaissé Réel :', 25, 118);
    doc.setFont('helvetica', 'bold');
    doc.text(`${conv.montantDecaisseFcfa.toLocaleString('fr-FR')} FCFA (${(conv.montantDecaisseFcfa / 1000000).toFixed(1)} M)`, 85, 118);

    doc.setFont('helvetica', 'normal');
    doc.text('Taux de Décaissement Global :', 25, 125);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 118, 110);
    doc.text(`${conv.tauxDecaissementPct} %`, 85, 125);
    doc.setTextColor(15, 23, 42);

    const reliquat = conv.montantTotalFcfa - conv.montantDecaisseFcfa;
    doc.setFont('helvetica', 'normal');
    doc.text('Reliquat à Décaisser :', pageWidth - 85, 111);
    doc.setFont('helvetica', 'bold');
    doc.text(`${reliquat.toLocaleString('fr-FR')} FCFA`, pageWidth - 25, 111, { align: 'right' });

    // Section 3: Zones et Établissements
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('3. ZONES D\'INTERVENTION & INFRASTRUCTURES COUVERTES', 20, 138);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`• Régions impactées : ${conv.regionsImpactees.join(', ')}`, 25, 144);
    doc.text(`• Établissements bénéficiaires : ${conv.etablissementsBeneficiaires.join(', ')}`, 25, 150);
    doc.text(`• Volets d'intervention : ${conv.voletsIntervention.map(v => v.replace(/_/g, ' ')).join(', ')}`, 25, 156);

    // Section 4: Indicateurs d'Impact Socio-Éducatif
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('4. ÉVALUATION DE L\'IMPACT SOCIO-ÉDUCATIF MESURÉ', 20, 166);

    doc.setFillColor(240, 253, 250); // Teal 50
    doc.roundedRect(20, 170, pageWidth - 40, 36, 2, 2, 'F');
    doc.setDrawColor(204, 251, 241);
    doc.roundedRect(20, 170, pageWidth - 40, 36, 2, 2, 'S');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`• Élèves bénéficiaires directs : ${conv.impactSocioEducatif.elevesBeneficiairesDirects.toLocaleString('fr-FR')} élèves`, 25, 177);
    doc.text(`• Proportion de filles scolarisées : ${conv.impactSocioEducatif.dontFillesPct} %`, 25, 183);
    doc.text(`• Salles de classe / laboratoires équipés : ${conv.impactSocioEducatif.sallesConstruitesOuEquipees} unités`, 25, 189);
    doc.text(`• Manuels scolaires & kits pédagogiques distribués : ${conv.impactSocioEducatif.manuelsFournis.toLocaleString('fr-FR')} unités`, 25, 195);
    doc.text(`• Taux de réussite aux examens post-projet : ${conv.impactSocioEducatif.tauxReussiteExamensApresProjetPct} %`, 25, 201);

    doc.text(`• Baisse du taux d'abandon : -${conv.impactSocioEducatif.reductionTauxAbandonPct} %`, pageWidth - 80, 177);

    // Section 5: Certification et Visas Hiérarchiques
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('5. CERTIFICATION HIÉRARCHIQUE & SCEAU OFFICIEL DU MINISTÈRE', 20, 215);

    // Cartouches de signatures
    const boxWidth = (pageWidth - 48) / 2;
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(20, 220, boxWidth, 38, 2, 2, 'S');
    doc.roundedRect(28 + boxWidth, 220, boxWidth, 38, 2, 2, 'S');

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Le Directeur des Partenariats Public-Privé', 24, 226);
    doc.setFont('helvetica', 'normal');
    doc.text('M. Mamane Sani (DPPP/MEN)', 24, 232);
    doc.text('« Vu et certifié conforme au protocole »', 24, 238);
    doc.setTextColor(15, 118, 110);
    doc.setFont('helvetica', 'bold');
    doc.text('VISA OFFICIEL DPPP · HOMOLOGUÉ', 24, 252);
    doc.setTextColor(15, 23, 42);

    doc.setFont('helvetica', 'bold');
    doc.text('Pour le Ministre et par Délégation,', 32 + boxWidth, 226);
    doc.text('Le Secrétaire Général du MEN', 32 + boxWidth, 231);
    doc.setFont('helvetica', 'normal');
    doc.text('Sceau de la République du Niger', 32 + boxWidth, 238);
    doc.setTextColor(22, 101, 52);
    doc.setFont('helvetica', 'bold');
    doc.text('APPROBATION DÉFINITIVE WORM', 32 + boxWidth, 252);
    doc.setTextColor(15, 23, 42);

    // Pied de page tricolore
    doc.setFillColor(14, 159, 110);
    doc.rect(0, pageHeight - 8, pageWidth, 2.5, 'F');
    doc.setFillColor(255, 255, 255);
    doc.rect(0, pageHeight - 5.5, pageWidth, 1.5, 'F');
    doc.setFillColor(224, 86, 36);
    doc.rect(0, pageHeight - 4, pageWidth, 4, 'F');

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text('SIGEA - Système Intégré de Gestion de l\'Éducation et des Apprentissages · République du Niger · Document Officiel Sécurisé', pageWidth / 2, pageHeight - 10, { align: 'center' });

    doc.save(`Fiche_Officielle_Convention_${conv.codeConvention}.pdf`);
    showToast(`✓ Fiche officielle PDF de la convention ${conv.codeConvention} générée et téléchargée !`);
  };

  const filteredConventions = conventions.filter(c => {
    const matchType = selectedTypePartenaire === 'TOUS' || c.typePartenaire === selectedTypePartenaire;
    const matchQ = c.titreConvention.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   c.partenaireNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   c.codeConvention.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchQ;
  });

  const filteredTaches = taches.filter(t => {
    if (filterStatutTache === 'TOUS') return true;
    return t.statut === filterStatutTache;
  });

  return (
    <div className="space-y-6 w-full text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-xs font-bold border border-slate-700 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner DPPP */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-teal-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Coopération & Financements Innovants
              </span>
              <span className="text-xs text-slate-300">Cadre Contractuel État du Niger · ONG & Privé</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <Handshake className="w-8 h-8 text-teal-400" />
              Direction des Partenariats Public-Privé (DPPP)
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Suivi contractuel rigoureux des conventions de financement, gouvernance des protocoles d'accord État-Partenaires, évaluation mesurable de l'impact socio-éducatif, délégation de suivi aux agents subordonnés et reporting mensuel avec visa hiérarchique certifié.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowNouvelleConventionModal(true)}
              className="px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold rounded-xl text-xs transition shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nouvelle Convention PPP
            </button>
            <button
              onClick={() => {
                if (conventions.length > 0) {
                  handleExportPdfConvention(conventions[0]);
                }
              }}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition border border-white/15 flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimer Fiche Synthèse (PDF)
            </button>
          </div>
        </div>

        {/* 4 Indicateurs Clés Nationaux */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-teal-300 text-xs font-semibold">
              <DollarSign className="w-4 h-4" />
              <span>Financements Engagés</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-white mt-1">
              {(stats.montantTotalEngageFcfa / 1000000).toFixed(1)} M FCFA
            </div>
            <p className="text-[10px] text-slate-300">
              Décaissé : {(stats.montantTotalDecaisseFcfa / 1000000).toFixed(1)} M ({stats.tauxDecaissementMoyenPct}%)
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold">
              <Users className="w-4 h-4" />
              <span>Élèves Bénéficiaires</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-white mt-1">
              {stats.totalElevesImpactes.toLocaleString('fr-FR')}
            </div>
            <p className="text-[10px] text-slate-300">Sur {stats.nombreEtablissementsBeneficiaires} écoles partenaires</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
              <FileCheck2 className="w-4 h-4" />
              <span>Conventions Actives</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-white mt-1">
              {stats.totalConventionsActives}
            </div>
            <p className="text-[10px] text-slate-300">Protocoles pluriannuels en cours</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
              <Clock className="w-4 h-4" />
              <span>Missions & Visas en Cours</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-white mt-1">
              {taches.filter(t => t.statut === 'EN_COURS' || t.statut === 'RAPPORT_SOUMIS').length} Tâches · {stats.rapportsMensuelsEnAttenteVisa} Visas
            </div>
            <p className="text-[10px] text-slate-300">Circuit hiérarchique actif</p>
          </div>
        </div>
      </div>

      {/* Barre d'onglets */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2">
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <button
            onClick={() => setActiveTab('CONVENTIONS')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'CONVENTIONS'
                ? 'bg-teal-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Suivi Contractuel & Conventions ({conventions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('REPORTING_MENSUEL')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'REPORTING_MENSUEL'
                ? 'bg-teal-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Workflow de Reporting Mensuel ({rapports.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('DELEGATION_TACHES')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'DELEGATION_TACHES'
                ? 'bg-teal-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Délégation Subordonnés & Visas ({taches.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('IMPACT_SOCIO_EDUCATIF')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'IMPACT_SOCIO_EDUCATIF'
                ? 'bg-teal-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Évaluation Impact Socio-Éducatif</span>
          </button>
        </div>

        {/* Filtre type de partenaire si onglet Conventions */}
        {activeTab === 'CONVENTIONS' && (
          <div className="flex items-center gap-2">
            <select
              value={selectedTypePartenaire}
              onChange={(e) => setSelectedTypePartenaire(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
            >
              <option value="TOUS">Tous les types de partenaires</option>
              <option value="ONG_INTERNATIONALE">ONG Internationales</option>
              <option value="ENTREPRISE_RSE">Entreprises & RSE Privé</option>
              <option value="FONDATION_PRIVEE">Fondations Privées</option>
              <option value="BAILLEUR_CONSORTIUM">Consortiums Bailleurs</option>
            </select>
          </div>
        )}
      </div>

      {/* ========================================================
          ONGLET 1 : SUIVI CONTRACTUEL ET CONVENTIONS DE FINANCEMENT
          ======================================================== */}
      {activeTab === 'CONVENTIONS' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher une convention, bailleur ou code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div className="text-xs text-slate-500 font-medium">
              {filteredConventions.length} convention(s) trouvée(s)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredConventions.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 hover:border-teal-300 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                      {c.codeConvention}
                    </span>
                    <h4 className="text-sm font-black text-slate-900 mt-1 line-clamp-2">
                      {c.titreConvention}
                    </h4>
                    <span className="text-xs text-slate-600 block mt-0.5 font-bold">
                      Partenaire : {c.partenaireNom}
                    </span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 ${
                    c.statutConvention === 'SIGNEE_ACTIVE' ? 'bg-emerald-100 text-emerald-800' :
                    c.statutConvention === 'EN_NEGOCIATION' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {c.statutConvention.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Montant total engagé :</span>
                    <strong className="text-slate-900 font-mono font-black">
                      {(c.montantTotalFcfa / 1000000).toFixed(1)} M FCFA
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Montant décaissé :</span>
                    <strong className="text-teal-700 font-mono font-bold">
                      {(c.montantDecaisseFcfa / 1000000).toFixed(1)} M FCFA ({c.tauxDecaissementPct}%)
                    </strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-teal-600 h-full rounded-full"
                      style={{ width: `${c.tauxDecaissementPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1">
                    <span>Validité : {c.dateSignature} au {c.dateFinPrevue}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 text-xs">
                  <span className="text-[10px] text-slate-500 uppercase font-black block mb-1">
                    Régions & Volets d'intervention :
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {c.regionsImpactees.map(r => (
                      <span key={r} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px]">
                        {r}
                      </span>
                    ))}
                    {c.voletsIntervention.map(v => (
                      <span key={v} className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 font-bold text-[10px]">
                        {v.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] gap-2">
                  <button
                    onClick={() => handleExportPdfConvention(c)}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg transition cursor-pointer flex items-center gap-1.5 text-[11px]"
                    title="Imprimer la fiche récapitulative officielle signée"
                  >
                    <Printer className="w-3.5 h-3.5 text-teal-700" />
                    <span>Fiche PDF</span>
                  </button>

                  <button
                    onClick={() => setSelectedConventionDetails(c)}
                    className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold rounded-lg transition cursor-pointer flex items-center gap-1 text-[11px]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Détails & Fiche</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          ONGLET 2 : WORKFLOW DE REPORTING MENSUEL (AVEC VISAS)
          ======================================================== */}
      {activeTab === 'REPORTING_MENSUEL' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-teal-700" />
                  Circuit Hiérarchique de Validation des Rapports Mensuels
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chaque rapport d'activité mensuel transmis par un partenaire est instruit selon la chaîne hiérarchique réglementaire : Soumission Partenaire · Visa Territorial DREN · Visa Technique DPPP · Homologation Finale Secrétariat Général.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {rapports.map((r) => (
                <div
                  key={r.id}
                  className="bg-slate-50/70 rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-teal-300 transition space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-1 rounded-lg bg-teal-900 text-teal-200 font-mono font-black text-xs">
                        {r.mois}
                      </span>
                      <span className="font-bold text-slate-800 text-xs">
                        {r.titreProjet}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                        r.statutWorkflow === 'APPROUVE_SG' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                        r.statutWorkflow === 'VALIDE_DPPP' ? 'bg-teal-100 text-teal-800 border border-teal-300' :
                        r.statutWorkflow === 'VISE_DREN' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                        'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        Étape : {r.statutWorkflow.replace(/_/g, ' ')}
                      </span>

                      {r.statutWorkflow !== 'APPROUVE_SG' && (
                        <button
                          onClick={() => handleAvancerRapport(r.id)}
                          className="px-3 py-1 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-[10px] font-black transition cursor-pointer flex items-center gap-1 shadow-2xs"
                        >
                          <Send className="w-3 h-3" />
                          <span>Apposer Visa Hiérarchique</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {r.activitesMois}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-2 border-t border-slate-200/80">
                    <div className="text-slate-500">
                      Partenaire : <strong className="text-slate-800">{r.partenaireNom}</strong>
                    </div>
                    <div className="text-slate-500">
                      Région : <strong className="text-slate-800">{r.region}</strong>
                    </div>
                    <div className="text-slate-500">
                      Dépense mois : <strong className="text-teal-800 font-mono font-black">{r.depensesMoisFcfa.toLocaleString('fr-FR')} FCFA</strong>
                    </div>
                  </div>

                  {/* Visas appliqués */}
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                    {r.visaDrenDate && (
                      <span className="text-blue-700 font-medium">
                        ✓ Visa DREN : {r.visaDrenSignataire} ({r.visaDrenDate})
                      </span>
                    )}
                    {r.visaDpppDate && (
                      <span className="text-teal-700 font-medium">
                        ✓ Visa DPPP : {r.visaDpppSignataire} ({r.visaDpppDate})
                      </span>
                    )}
                    {r.visaApprobatifSgDate && (
                      <span className="text-emerald-700 font-bold">
                        ✓ Approbation Définitive Secrétaire Général ({r.visaApprobatifSgDate})
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ONGLET 3 : DÉLÉGATION DE TÂCHES AUX AGENTS SUBORDONNÉS
          ======================================================== */}
      {activeTab === 'DELEGATION_TACHES' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-teal-100 text-teal-900 border border-teal-200">
                    Gouvernance Opérationnelle des Projets
                  </span>
                  <span className="text-xs text-slate-500 font-medium">Supervision Décentralisée · DPPP</span>
                </div>
                <h3 className="text-base font-black text-slate-900 mt-1 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-teal-700" />
                  Délégation de Suivi Contractuel & Validation Hiérarchique par Étapes
                </h3>
                <p className="text-xs text-slate-600 max-w-3xl mt-0.5">
                  Déléguez des missions de vérification in situ, d'audit technique ou de conformité à des agents subordonnés (ingénieurs, inspecteurs DREN, chefs de division). Suivez la soumission de leurs rapports de mission et appliquez les visas de conformité hiérarchiques.
                </p>
              </div>

              <button
                onClick={() => setShowNouvelleTacheModal(true)}
                className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer shrink-0 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Déléguer une Tâche
              </button>
            </div>

            {/* Filtres de statut de tâches */}
            <div className="flex flex-wrap items-center gap-2 py-1.5 gap-y-1 border-t border-slate-100">
              <span className="text-xs text-slate-500 font-bold shrink-0">Filtrer par statut :</span>
              {['TOUS', 'DELEGUEE', 'EN_COURS', 'RAPPORT_SOUMIS', 'VALIDEE_SUPERIEUR', 'CLOTUREE'].map(st => (
                <button
                  key={st}
                  onClick={() => setFilterStatutTache(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
                    filterStatutTache === st
                      ? 'bg-teal-800 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Grille des tâches déléguées */}
          <div className="space-y-3">
            {filteredTaches.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3 hover:border-teal-300 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-black text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                      {t.codeTache}
                    </span>
                    <span className="text-xs font-black text-slate-900">
                      {t.intituleTache}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">
                      (Liée à : {t.codeConvention})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                      t.priorite === 'URGENTE' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                      t.priorite === 'HAUTE' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      Priorité : {t.priorite}
                    </span>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                      t.statut === 'CLOTUREE' ? 'bg-slate-100 text-slate-800 border border-slate-300' :
                      t.statut === 'VALIDEE_SUPERIEUR' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                      t.statut === 'RAPPORT_SOUMIS' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                      t.statut === 'EN_COURS' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      'bg-teal-50 text-teal-800 border border-teal-200'
                    }`}>
                      {t.statut.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {t.descriptionMission}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-2 border-t border-slate-100">
                  <div className="text-slate-500">
                    Agent Subordonné Délégué : <strong className="text-slate-800">{t.agentSubordonneNom}</strong> ({t.agentSubordonneRole})
                  </div>
                  <div className="text-slate-500">
                    Mandaté par : <strong className="text-slate-800">{t.superieurHierarchiqueNom}</strong>
                  </div>
                  <div className="text-slate-500">
                    Échéance : <strong className="text-slate-800">{t.echeanceDate}</strong> (délégué le {t.dateDelegation})
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 border border-slate-100">
                  <span className="font-bold text-slate-600 block text-[10px] uppercase">Livrable attendu :</span>
                  <p className="text-slate-800 font-medium">{t.livrableAttendu}</p>
                </div>

                {/* Bloc Rapport de Mission si soumis */}
                {t.rapportContenu && (
                  <div className="p-3 bg-blue-50/70 rounded-xl text-xs space-y-1.5 border border-blue-200">
                    <div className="flex items-center justify-between text-blue-900 font-bold">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-blue-700" />
                        Rapport de Mission Déposé (le {t.rapportSoumisDate}) :
                      </span>
                      {t.scoreQualiteExecution && (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-black text-[10px]">
                          Note Qualité : {t.scoreQualiteExecution}/100
                        </span>
                      )}
                    </div>
                    <p className="text-slate-800 leading-relaxed italic">{t.rapportContenu}</p>

                    {t.visaSuperieurCommentaire && (
                      <div className="pt-2 border-t border-blue-200/60 text-[11px] text-emerald-800 font-medium">
                        ✓ Visa Supérieur ({t.visaSuperieurDate}) : {t.visaSuperieurCommentaire}
                      </div>
                    )}
                  </div>
                )}

                {/* Boutons d'action workflow */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  {/* Action 1 : L'agent soumet son rapport */}
                  {t.statut !== 'RAPPORT_SOUMIS' && t.statut !== 'VALIDEE_SUPERIEUR' && t.statut !== 'CLOTUREE' && (
                    <button
                      onClick={() => setTacheEnRapport(t)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Déposer Rapport de Mission</span>
                    </button>
                  )}

                  {/* Action 2 : Le supérieur valide avec visa */}
                  {t.statut === 'RAPPORT_SOUMIS' && (
                    <button
                      onClick={() => setTacheAValider(t)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-black transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Apposer Visa Hiérarchique</span>
                    </button>
                  )}

                  {/* Action 3 : Clôturer la tâche */}
                  {t.statut === 'VALIDEE_SUPERIEUR' && (
                    <button
                      onClick={() => handleCloturerTache(t.id)}
                      className="px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Archiver & Clôturer Tâche</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          ONGLET 4 : ÉVALUATION DE L'IMPACT SOCIO-ÉDUCATIF
          ======================================================== */}
      {activeTab === 'IMPACT_SOCIO_EDUCATIF' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {conventions.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                <div>
                  <span className="font-mono text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md">
                    {c.codeConvention}
                  </span>
                  <h4 className="text-sm font-black text-slate-900 mt-1">{c.titreConvention}</h4>
                  <p className="text-xs text-slate-500">{c.partenaireNom}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Élèves bénéficiaires :</span>
                    <strong className="text-slate-900 font-black">{c.impactSocioEducatif.elevesBeneficiairesDirects.toLocaleString('fr-FR')}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Part des filles scolarisées :</span>
                    <strong className="text-indigo-700 font-black">{c.impactSocioEducatif.dontFillesPct}%</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Salles de classe construites / réhabilitées :</span>
                    <strong className="text-emerald-700 font-black">{c.impactSocioEducatif.sallesConstruitesOuEquipees}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Taux de réussite aux examens post-projet :</span>
                    <strong className="text-teal-700 font-black">{c.impactSocioEducatif.tauxReussiteExamensApresProjetPct}%</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Baisse du taux d'abandon scolaire :</span>
                    <strong className="text-emerald-700 font-black">-{c.impactSocioEducatif.reductionTauxAbandonPct}%</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                  <span className="truncate max-w-[150px]">Établissements : {c.etablissementsBeneficiaires.join(', ')}</span>
                  <button
                    onClick={() => handleExportPdfConvention(c)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Download className="w-3 h-3 text-teal-700" />
                    <span>Fiche PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          MODALES D'INTERACTION
          ======================================================== */}

      {/* MODAL CRÉATION NOUVELLE CONVENTION */}
      {showNouvelleConventionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Handshake className="w-5 h-5 text-teal-600" />
                Contractualisation d'une Nouvelle Convention PPP
              </h3>
              <button
                onClick={() => setShowNouvelleConventionModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateConvention} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Titre de la Convention / Projet</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Programme Solaire & Cantines du Sahel..."
                  value={nouvelleConv.titreConvention}
                  onChange={(e) => setNouvelleConv({ ...nouvelleConv, titreConvention: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Type de Partenaire</label>
                  <select
                    value={nouvelleConv.typePartenaire}
                    onChange={(e) => setNouvelleConv({ ...nouvelleConv, typePartenaire: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="ONG_INTERNATIONALE">ONG Internationale</option>
                    <option value="ENTREPRISE_RSE">Entreprise & RSE Privé</option>
                    <option value="FONDATION_PRIVEE">Fondation Privée</option>
                    <option value="BAILLEUR_CONSORTIUM">Consortium Bailleurs</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Raison Sociale Partenaire</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: ONG Sahel Vert"
                    value={nouvelleConv.partenaireNom}
                    onChange={(e) => setNouvelleConv({ ...nouvelleConv, partenaireNom: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Montant Total Engagé (FCFA)</label>
                  <input
                    type="number"
                    required
                    value={nouvelleConv.montantTotalFcfa}
                    onChange={(e) => setNouvelleConv({ ...nouvelleConv, montantTotalFcfa: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Montant Décaissé Initial (FCFA)</label>
                  <input
                    type="number"
                    value={nouvelleConv.montantDecaisseFcfa}
                    onChange={(e) => setNouvelleConv({ ...nouvelleConv, montantDecaisseFcfa: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Régions Impactées</label>
                  <input
                    type="text"
                    placeholder="Tillabéri, Dosso..."
                    value={nouvelleConv.regionsImpactees}
                    onChange={(e) => setNouvelleConv({ ...nouvelleConv, regionsImpactees: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Établissements Bénéficiaires</label>
                  <input
                    type="text"
                    placeholder="CES Torodi, Lycée Abalak..."
                    value={nouvelleConv.etablissementsBeneficiaires}
                    onChange={(e) => setNouvelleConv({ ...nouvelleConv, etablissementsBeneficiaires: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Élèves Impactés Directs</label>
                  <input
                    type="number"
                    value={nouvelleConv.elevesImpactes}
                    onChange={(e) => setNouvelleConv({ ...nouvelleConv, elevesImpactes: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Dont Filles (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={nouvelleConv.dontFillesPct}
                    onChange={(e) => setNouvelleConv({ ...nouvelleConv, dontFillesPct: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNouvelleConventionModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-black cursor-pointer shadow-sm"
                >
                  Valider et Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CRÉATION DE NOUVELLE TÂCHE DÉLÉGUÉE */}
      {showNouvelleTacheModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-teal-600" />
                Déléguer une Tâche de Suivi Contractuel
              </h3>
              <button
                onClick={() => setShowNouvelleTacheModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreerTache} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Convention Partenariale Rattachée</label>
                <select
                  required
                  value={nouvelleTache.conventionId}
                  onChange={(e) => setNouvelleTache({ ...nouvelleTache, conventionId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                >
                  <option value="">Sélectionner une convention active...</option>
                  {conventions.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.codeConvention} - {c.titreConvention} ({c.partenaireNom})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Intitulé de la Tâche Déléguée</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Inspection technique in situ du forage et de la cantine"
                  value={nouvelleTache.intituleTache}
                  onChange={(e) => setNouvelleTache({ ...nouvelleTache, intituleTache: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description Détaillée de la Mission</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Précisez les instructions précises, points de contrôle et exigences..."
                  value={nouvelleTache.descriptionMission}
                  onChange={(e) => setNouvelleTache({ ...nouvelleTache, descriptionMission: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Agent Subordonné Assigné</label>
                  <input
                    type="text"
                    required
                    value={nouvelleTache.agentSubordonneNom}
                    onChange={(e) => setNouvelleTache({ ...nouvelleTache, agentSubordonneNom: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fonction / Rôle de l'Agent</label>
                  <input
                    type="text"
                    required
                    value={nouvelleTache.agentSubordonneRole}
                    onChange={(e) => setNouvelleTache({ ...nouvelleTache, agentSubordonneRole: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date d'Échéance</label>
                  <input
                    type="date"
                    required
                    value={nouvelleTache.echeanceDate}
                    onChange={(e) => setNouvelleTache({ ...nouvelleTache, echeanceDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Niveau de Priorité</label>
                  <select
                    value={nouvelleTache.priorite}
                    onChange={(e) => setNouvelleTache({ ...nouvelleTache, priorite: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="NORMALE">Normale</option>
                    <option value="HAUTE">Haute</option>
                    <option value="URGENTE">Urgente</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Livrable Exigé</label>
                <input
                  type="text"
                  required
                  value={nouvelleTache.livrableAttendu}
                  onChange={(e) => setNouvelleTache({ ...nouvelleTache, livrableAttendu: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNouvelleTacheModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-black cursor-pointer shadow-sm"
                >
                  Confirmer et Déléguer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SOUMISSION DU RAPPORT DE MISSION (PAR LE SUBORDONNÉ) */}
      {tacheEnRapport && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                  {tacheEnRapport.codeTache}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  Déposer le Rapport de Mission de Suivi
                </h3>
              </div>
              <button
                onClick={() => setTacheEnRapport(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSoumettreRapportMission} className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <p className="font-bold text-slate-800">{tacheEnRapport.intituleTache}</p>
                <p className="text-slate-600">{tacheEnRapport.descriptionMission}</p>
                <span className="text-[11px] text-teal-800 font-bold block pt-1">
                  Livrable : {tacheEnRapport.livrableAttendu}
                </span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Constats de Terrain, Résultats et Mesures Obtenues
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Rédigez la synthèse des constats physiques sur le terrain, dates des visites, conformité des installations, échanges avec les COGES et chefs d'établissements..."
                  value={rapportMissionContenu}
                  onChange={(e) => setRapportMissionContenu(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTacheEnRapport(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black cursor-pointer shadow-sm flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Transmettre Rapport à la Hiérarchie</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL VALIDATION HIÉRARCHIQUE (PAR LE SUPÉRIEUR) */}
      {tacheAValider && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                  {tacheAValider.codeTache}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  Validation Hiérarchique & Apposition de Visa
                </h3>
              </div>
              <button
                onClick={() => setTacheAValider(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleValiderParHierarchie} className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1">
                <span className="text-[10px] font-black text-blue-900 uppercase">Rapport de mission soumis :</span>
                <p className="text-slate-800 italic">{tacheAValider.rapportContenu}</p>
                <span className="text-[10px] text-slate-500 block pt-1">
                  Par {tacheAValider.agentSubordonneNom} le {tacheAValider.rapportSoumisDate}
                </span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Commentaire & Visa du Supérieur Hiérarchique
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="ex: Vu et certifié conforme. Travaux physiques validés et conformes au devis..."
                  value={visaCommentaire}
                  onChange={(e) => setVisaCommentaire(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Note d'Évaluation de la Qualité d'Exécution (/100) : {scoreQualite}
                </label>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={scoreQualite}
                  onChange={(e) => setScoreQualite(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTacheAValider(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black cursor-pointer shadow-sm flex items-center gap-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Homologuer & Apposer Visa</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FICHE DÉTAILS CONVENTION */}
      {selectedConventionDetails && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                  {selectedConventionDetails.codeConvention}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  {selectedConventionDetails.titreConvention}
                </h3>
              </div>
              <button
                onClick={() => setSelectedConventionDetails(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="font-bold text-slate-800">Partenaire signataire :</span>
                <p className="text-slate-700 font-semibold">{selectedConventionDetails.partenaireNom}</p>
                <p className="text-[11px] text-slate-500">Statut : {selectedConventionDetails.statutConvention}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-100">
                  <span className="text-[10px] text-teal-800 font-bold block">Montant Total</span>
                  <span className="text-sm font-black text-slate-900 font-mono">
                    {(selectedConventionDetails.montantTotalFcfa / 1000000).toFixed(1)} M FCFA
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
                  <span className="text-[10px] text-emerald-800 font-bold block">Décaissé ({selectedConventionDetails.tauxDecaissementPct}%)</span>
                  <span className="text-sm font-black text-emerald-800 font-mono">
                    {(selectedConventionDetails.montantDecaisseFcfa / 1000000).toFixed(1)} M FCFA
                  </span>
                </div>
              </div>

              <div>
                <span className="font-bold text-slate-800 block mb-1">Établissements partenaires :</span>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700 text-[11px]">
                  {selectedConventionDetails.etablissementsBeneficiaires.map(e => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
                <span>Responsable de suivi DPPP :</span>
                <strong className="text-slate-800">{selectedConventionDetails.responsableDpppSuivi}</strong>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <button
                onClick={() => handleExportPdfConvention(selectedConventionDetails)}
                className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-2xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Télécharger Fiche Officielle (PDF)</span>
              </button>

              <button
                onClick={() => setSelectedConventionDetails(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer"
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
