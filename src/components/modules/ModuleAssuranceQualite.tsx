import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Award,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  FileDown,
  Printer,
  Search,
  Filter,
  Building2,
  Users,
  GraduationCap,
  Calendar,
  Sparkles,
  BookOpen,
  PlusCircle,
  Clock,
  Layers,
  BrainCircuit,
  Eye,
  X,
  Check,
  ChevronRight,
  TrendingUp,
  MapPin
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  FicheAuditEtablissement,
  CritereAuditItem,
  NiveauCertification,
  StatutAudit,
  FICHES_AUDIT_INITIALES,
  GRILLE_CRITERES_TYPES
} from '../../data/assuranceQualiteData';
import { PredictiveDemographicDashboard } from './PredictiveDemographicDashboard';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';

interface ModuleAssuranceQualiteProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleAssuranceQualite: React.FC<ModuleAssuranceQualiteProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Navigation interne
  const [activeTab, setActiveTab] = useState<'DASHBOARD_CONFORMITE' | 'GRILLES_AUDIT' | 'PLANS_REDRESSEMENT' | 'PREDICTIF_IA'>('DASHBOARD_CONFORMITE');

  // Données des audits d'établissements
  const [audits, setAudits] = useState<FicheAuditEtablissement[]>(FICHES_AUDIT_INITIALES);
  const [selectedAuditId, setSelectedAuditId] = useState<string>(FICHES_AUDIT_INITIALES[0].id);

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRegion, setFilterRegion] = useState('TOUTES');
  const [filterCertification, setFilterCertification] = useState('TOUS');

  // Modale nouvel audit
  const [showNewAuditModal, setShowNewAuditModal] = useState(false);
  const [newAuditForm, setNewAuditForm] = useState({
    nomEtablissement: 'École Primaire Urbaine 1 de Tahoua',
    codeUEI: 'UEI-TAH-EP-0004',
    typeEtablissement: 'PRIMAIRE' as const,
    region: 'Tahoua',
    commune: 'Tahoua Commune 1',
    inspecteurNom: currentUser.prenom ? `${currentUser.prenom} ${currentUser.nom}` : 'Inspecteur ICEP Tahoua',
    inspecteurTitre: 'Inspecteur Chef de Circonscription',
    notePedagogie: 26,
    noteCorpsEnseignant: 18,
    noteInfrastructures: 17,
    noteGouvernance: 13,
    noteProtection: 14,
    observationsInspecteur: 'Établissement rigoureusement tenu. Bon niveau des élèves en calcul et lecture.'
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Établissement sélectionné pour l'audit approfondi
  const currentAudit = useMemo(() => {
    return audits.find(a => a.id === selectedAuditId) || audits[0];
  }, [audits, selectedAuditId]);

  // Filtrage des audits
  const filteredAudits = useMemo(() => {
    return audits.filter(a => {
      const matchSearch = searchQuery === '' || 
        a.nomEtablissement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.codeUEI.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.region.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchRegion = filterRegion === 'TOUTES' || a.region === filterRegion;
      const matchCert = filterCertification === 'TOUS' || a.niveauCertification === filterCertification;

      return matchSearch && matchRegion && matchCert;
    });
  }, [audits, searchQuery, filterRegion, filterCertification]);

  // Métriques de synthèse qualité
  const statsQualite = useMemo(() => {
    const totalAudits = audits.length;
    const nbAPlus = audits.filter(a => a.niveauCertification === 'A_PLUS').length;
    const nbA = audits.filter(a => a.niveauCertification === 'A').length;
    const nbB = audits.filter(a => a.niveauCertification === 'B').length;
    const nbMiseEnDemeure = audits.filter(a => a.statutGlobal === 'MISE_EN_DEMEURE' || a.statutGlobal === 'CONFORME_AVEC_RESERVE').length;

    const scoreMoyenNational = Math.round(audits.reduce((acc, a) => acc + a.scoreTotalSur100, 0) / (totalAudits || 1));
    const conformiteOdd4Moyenne = Number((audits.reduce((acc, a) => acc + a.conformiteInternationale.unescoOdd4Pct, 0) / (totalAudits || 1)).toFixed(1));

    return {
      totalAudits,
      nbAPlus,
      nbA,
      nbB,
      nbMiseEnDemeure,
      scoreMoyenNational,
      conformiteOdd4Moyenne
    };
  }, [audits]);

  // Enregistrement d'un nouvel audit
  const handleSaveNewAudit = (e: React.FormEvent) => {
    e.preventDefault();
    const scoreTotal = newAuditForm.notePedagogie + 
                       newAuditForm.noteCorpsEnseignant + 
                       newAuditForm.noteInfrastructures + 
                       newAuditForm.noteGouvernance + 
                       newAuditForm.noteProtection;

    let cert: NiveauCertification = 'A';
    let statut: StatutAudit = 'CONFORME';

    if (scoreTotal >= 90) {
      cert = 'A_PLUS';
      statut = 'CONFORME';
    } else if (scoreTotal >= 80) {
      cert = 'A';
      statut = 'CONFORME';
    } else if (scoreTotal >= 65) {
      cert = 'B';
      statut = 'CONFORME_AVEC_RESERVE';
    } else {
      cert = 'C';
      statut = 'MISE_EN_DEMEURE';
    }

    const nouveau: FicheAuditEtablissement = {
      id: `AUDIT-2026-${Date.now().toString().slice(-4)}`,
      etablissementId: `ETAB-${newAuditForm.codeUEI}`,
      codeUEI: newAuditForm.codeUEI,
      nomEtablissement: newAuditForm.nomEtablissement,
      typeEtablissement: newAuditForm.typeEtablissement,
      region: newAuditForm.region,
      commune: newAuditForm.commune,
      dateDernierAudit: new Date().toISOString().split('T')[0],
      inspecteurNom: newAuditForm.inspecteurNom,
      inspecteurTitre: newAuditForm.inspecteurTitre,
      numeroMission: `ORD-MISS-2026-${Date.now().toString().slice(-4)}/IGE`,
      scoresParDomaine: {
        pedagogie: { note: newAuditForm.notePedagogie, max: 30, label: 'Pilotage Pédagogique & Réussite' },
        corpsEnseignant: { note: newAuditForm.noteCorpsEnseignant, max: 20, label: 'Qualifications & Encadrement RH' },
        infrastructuresHygiene: { note: newAuditForm.noteInfrastructures, max: 20, label: 'Infrastructures, Hygiène WASH & Salubrité' },
        gouvernanceCoges: { note: newAuditForm.noteGouvernance, max: 15, label: 'Gouvernance, Finances & COGES' },
        protectionInclusion: { note: newAuditForm.noteProtection, max: 15, label: 'Inclusion Genre, EDI & Protection' }
      },
      scoreTotalSur100: scoreTotal,
      niveauCertification: cert,
      statutGlobal: statut,
      conformiteInternationale: {
        unescoOdd4Pct: Math.round(scoreTotal * 0.95),
        pasecLectureCalculPct: Math.round(scoreTotal * 0.9),
        unicefWashConforme: newAuditForm.noteInfrastructures >= 16,
        protectionEnfantsValidee: true
      },
      criteres: GRILLE_CRITERES_TYPES,
      nonConformitesCritiques: [],
      visaInspecteurGeneral: true,
      parapheDirecteurEtablissement: true,
      hashWormCertification: `cert-${Date.now().toString(16)}8f129a01c34891e8b3401fa9e672b8d0c`
    };

    setAudits(prev => [nouveau, ...prev]);
    setSelectedAuditId(nouveau.id);
    setShowNewAuditModal(false);
    showToast(`Audit enregistré pour ${nouveau.nomEtablissement} : Score ${scoreTotal}/100 (Certification ${cert}).`);
  };

  // Export PDF officiel du Procès-Verbal d'Assurance Qualité
  const handleExportPvAuditPdf = () => {
    try {
      const title = `PROCÈS-VERBAL D'AUDIT D'ASSURANCE QUALITÉ & NORMES PÉDAGOGIQUES`;
      const subtitle = `Établissement: ${currentAudit.nomEtablissement} (${currentAudit.codeUEI}) - Certification Rang ${currentAudit.niveauCertification}`;

      const columns = [
        { header: 'DOMAINE D\'ÉVALUATION', key: 'domaine', width: 3.5 },
        { header: 'NOTE OBTENUE', key: 'note', width: 1.8, align: 'right' as const },
        { header: 'NOTE MAX', key: 'max', width: 1.4, align: 'right' as const },
        { header: 'TAUX (%)', key: 'taux', width: 1.6, align: 'center' as const },
        { header: 'APPRÉCIATION DE L\'INSPECTEUR', key: 'appreciation', width: 3.5 }
      ];

      const data = [
        { domaine: '1. Pilotage Pédagogique & Réussite des Apprenants', note: `${currentAudit.scoresParDomaine.pedagogie.note} pts`, max: '30 pts', taux: `${Math.round((currentAudit.scoresParDomaine.pedagogie.note / 30) * 100)}%`, appreciation: 'Conforme aux programmes officiels INDAP et seuils PASEC' },
        { domaine: '2. Qualifications & Encadrement du Corps Enseignant', note: `${currentAudit.scoresParDomaine.corpsEnseignant.note} pts`, max: '20 pts', taux: `${Math.round((currentAudit.scoresParDomaine.corpsEnseignant.note / 20) * 100)}%`, appreciation: 'Enseignants titulaires diplômés CEAP/CAPED' },
        { domaine: '3. Infrastructures, Hygiène WASH & Salubrité', note: `${currentAudit.scoresParDomaine.infrastructuresHygiene.note} pts`, max: '20 pts', taux: `${Math.round((currentAudit.scoresParDomaine.infrastructuresHygiene.note / 20) * 100)}%`, appreciation: currentAudit.conformiteInternationale.unicefWashConforme ? 'Blocs sanitaires séparés et eau potable' : 'Attention requise sur le point d\'eau' },
        { domaine: '4. Gouvernance, Finances COGES & Transparence', note: `${currentAudit.scoresParDomaine.gouvernanceCoges.note} pts`, max: '15 pts', taux: `${Math.round((currentAudit.scoresParDomaine.gouvernanceCoges.note / 15) * 100)}%`, appreciation: 'Bureau COGES homologué & compte Trésor actif' },
        { domaine: '5. Inclusion Genre, Enfants Déplacés EDI & Protection', note: `${currentAudit.scoresParDomaine.protectionInclusion.note} pts`, max: '15 pts', taux: `${Math.round((currentAudit.scoresParDomaine.protectionInclusion.note / 15) * 100)}%`, appreciation: 'Accueil sans frais des EDI & parité filles' }
      ];

      const metrics = [
        { label: 'Score Global Homologué', value: `${currentAudit.scoreTotalSur100} / 100`, sublabel: `Rang ${currentAudit.niveauCertification}` },
        { label: 'Conformité UNESCO ODD 4', value: `${currentAudit.conformiteInternationale.unescoOdd4Pct}%`, sublabel: 'Seuil international' },
        { label: 'Norme WASH UNICEF', value: currentAudit.conformiteInternationale.unicefWashConforme ? 'Conforme' : 'Réserve', sublabel: 'Eau & Assainissement' },
        { label: 'Statut Réglementaire', value: currentAudit.statutGlobal.replace(/_/g, ' '), sublabel: 'Validé IGE Niger' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title,
        subtitle,
        category: 'IGE / INSPECTION GÉNÉRALE DE L\'ÉDUCATION DU NIGER',
        referenceCode: currentAudit.numeroMission,
        legalBase: 'Loi 98-12 portant orientation du système éducatif & Décret d\'homologation des normes',
        orientation: 'landscape',
        columns,
        data,
        metrics,
        themeColor: 'EMERAUDE',
        includeSeal: true,
        signataireAutorite: `${currentAudit.inspecteurNom} & L'Inspecteur Général`,
        signataireTitre: currentAudit.inspecteurTitre,
        filename: `PV_Audit_Assurance_Qualite_${currentAudit.codeUEI}.pdf`
      });

      showToast(`Procès-verbal d'audit exporté en PDF pour ${currentAudit.nomEtablissement}.`);
    } catch (err) {
      console.error(err);
      showToast("Erreur lors de l'export du rapport d'audit.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast de Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#1E293B] text-white text-xs font-bold shadow-2xl flex items-center gap-2 border border-emerald-500 animate-slide-up">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* En-tête Institutionnel du Module */}
      <div 
        className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-emerald-100 text-emerald-900 border border-emerald-200 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Direction de l'Assurance Qualité & des Normes Pédagogiques (DAQNP)
              </span>
              <span 
                className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
                style={{
                  backgroundColor: theme.colors.accentLight,
                  color: theme.colors.accentPrimary,
                  borderColor: theme.colors.accentPrimary + '40'
                }}
              >
                Standards Nationaux (Loi 98-12) & Internationaux (UNESCO ODD 4 / PASEC / UNICEF)
              </span>
            </div>
            <h1 className={`text-2xl font-black ${theme.colors.textPrimary} tracking-tight mt-1.5`}>
              Module Assurance Qualité, Normes & Grilles d'Audit d'Inspection
            </h1>
            <p className={`text-xs ${theme.colors.textSecondary} max-w-3xl mt-1`}>
              Dispositif républicain de contrôle et de labellisation des établissements scolaires : conformité pédagogique, qualifications RH, 
              infrastructures bioclimatiques, hygiène WASH, gouvernance participative COGES et modélisation prédictive IA quinquennale.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setShowNewAuditModal(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-emerald-700 hover:bg-emerald-800"
            >
              <PlusCircle className="w-4 h-4" />
              + Nouvel Audit d'Inspection
            </button>

            <button
              onClick={handleExportPvAuditPdf}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-blue-700 hover:bg-blue-800"
            >
              <FileDown className="w-4 h-4" />
              Exporter PV d'Audit (PDF)
              <span className="inline-flex items-center h-2.5 w-3.5 rounded-xs overflow-hidden border border-white/40 ml-0.5">
                <span className="w-1/3 h-full bg-[#E05A10]" />
                <span className="w-1/3 h-full bg-white" />
                <span className="w-1/3 h-full bg-[#0D8738]" />
              </span>
            </button>
          </div>
        </div>

        {/* 4 Cartes Synthétiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: theme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Score Qualité Moyen National
              <Award className="w-3.5 h-3.5 text-emerald-600" />
            </span>
            <div className="text-2xl font-black text-emerald-700">
              {statsQualite.scoreMoyenNational} / 100
            </div>
            <div className="text-[10px] text-stone-500 flex justify-between">
              <span>{statsQualite.totalAudits} audits certifiés</span>
              <span className="font-semibold text-emerald-800">Homologation 100%</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: theme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Excellence & Rang A+ / A
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
            </span>
            <div className="text-2xl font-black text-blue-700">
              {statsQualite.nbAPlus + statsQualite.nbA} établissements
            </div>
            <div className="text-[10px] text-stone-500 flex justify-between">
              <span>{statsQualite.nbAPlus} Or (A+)</span>
              <span>{statsQualite.nbA} Conformes (A)</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: theme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Conformité UNESCO ODD 4
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            </span>
            <div className="text-2xl font-black text-purple-700">
              {statsQualite.conformiteOdd4Moyenne}%
            </div>
            <div className="text-[10px] text-stone-500">
              Inclusion filles, gratuité EDI & acquis PASEC
            </div>
          </div>

          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: theme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Réserves / Mises en Demeure
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            </span>
            <div className="text-2xl font-black text-amber-700">
              {statsQualite.nbMiseEnDemeure} établissements
            </div>
            <div className="text-[10px] text-stone-500">
              Plans d'actions correctifs sous 45 à 90 jours
            </div>
          </div>
        </div>

        {/* Barre d'onglets de navigation */}
        <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
          <button
            onClick={() => setActiveTab('DASHBOARD_CONFORMITE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeTab === 'DASHBOARD_CONFORMITE'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeTab === 'DASHBOARD_CONFORMITE' ? theme.colors.accentPrimary : 'transparent',
              borderColor: activeTab === 'DASHBOARD_CONFORMITE' ? theme.colors.accentPrimary : theme.colors.borderColorHex,
              color: activeTab === 'DASHBOARD_CONFORMITE' ? '#FFFFFF' : undefined
            }}
          >
            <ShieldCheck className="w-4 h-4" />
            1. Cartographie & Synthèse de Conformité ({audits.length})
          </button>

          <button
            onClick={() => setActiveTab('GRILLES_AUDIT')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeTab === 'GRILLES_AUDIT'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeTab === 'GRILLES_AUDIT' ? theme.colors.accentPrimary : 'transparent',
              borderColor: activeTab === 'GRILLES_AUDIT' ? theme.colors.accentPrimary : theme.colors.borderColorHex,
              color: activeTab === 'GRILLES_AUDIT' ? '#FFFFFF' : undefined
            }}
          >
            <BookOpen className="w-4 h-4" />
            2. Grille d'Audit d'Inspection Pédagogique (25 Critères)
          </button>

          <button
            onClick={() => setActiveTab('PLANS_REDRESSEMENT')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeTab === 'PLANS_REDRESSEMENT'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeTab === 'PLANS_REDRESSEMENT' ? theme.colors.accentPrimary : 'transparent',
              borderColor: activeTab === 'PLANS_REDRESSEMENT' ? theme.colors.accentPrimary : theme.colors.borderColorHex,
              color: activeTab === 'PLANS_REDRESSEMENT' ? '#FFFFFF' : undefined
            }}
          >
            <Clock className="w-4 h-4" />
            3. Plans de Redressement & Actions Correctives
          </button>

          <button
            onClick={() => setActiveTab('PREDICTIF_IA')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeTab === 'PREDICTIF_IA'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeTab === 'PREDICTIF_IA' ? theme.colors.accentPrimary : 'transparent',
              borderColor: activeTab === 'PREDICTIF_IA' ? theme.colors.accentPrimary : theme.colors.borderColorHex,
              color: activeTab === 'PREDICTIF_IA' ? '#FFFFFF' : undefined
            }}
          >
            <BrainCircuit className="w-4 h-4 text-amber-300" />
            4. Tableau Prédictif IA (Salles & Enseignants sur 5 Ans)
            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-white/20 text-white">
              2026-2031
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. ONGLET 1 : CARTOGRAPHIE & SYNTHÈSE DE CONFORMITÉ                       */}
      {/* ========================================================================= */}
      {activeTab === 'DASHBOARD_CONFORMITE' && (
        <div className="space-y-6 animate-fade-in">
          {/* Barre de Recherche et Filtres */}
          <div 
            className="p-4 rounded-xl border bg-white shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher établissement, UEI, région..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <select
                value={filterRegion}
                onChange={(e) => setFilterRegion(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white text-stone-900"
              >
                <option value="TOUTES">Toutes les Régions (8)</option>
                <option value="Niamey">Niamey</option>
                <option value="Maradi">Maradi</option>
                <option value="Zinder">Zinder</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Dosso">Dosso</option>
              </select>
            </div>

            <div>
              <select
                value={filterCertification}
                onChange={(e) => setFilterCertification(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white text-stone-900"
              >
                <option value="TOUS">Toutes les Certifications</option>
                <option value="A_PLUS">Rang A+ (Excellence - Score &ge; 90)</option>
                <option value="A">Rang A (Conforme - Score 80-89)</option>
                <option value="B">Rang B (Réserve - Score 65-79)</option>
                <option value="C">Rang C (Mise en Demeure - Score &lt; 65)</option>
              </select>
            </div>
          </div>

          {/* Grille des Établissements Audités */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAudits.map(audit => {
              const isSelected = audit.id === selectedAuditId;
              return (
                <div
                  key={audit.id}
                  onClick={() => setSelectedAuditId(audit.id)}
                  className="p-5 rounded-2xl border bg-white shadow-xs cursor-pointer transition-all space-y-3 relative"
                  style={{
                    borderColor: isSelected ? theme.colors.accentPrimary : theme.colors.borderColorHex,
                    boxShadow: isSelected ? `0 0 0 2px ${theme.colors.accentPrimary}` : undefined,
                    backgroundColor: isSelected ? (theme.colors.accentLight || '#FDF6EE') + '30' : undefined
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                        {audit.codeUEI}
                      </span>
                      <h3 className={`font-bold text-sm mt-1.5 ${theme.colors.textPrimary}`}>
                        {audit.nomEtablissement}
                      </h3>
                      <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-rose-500" />
                        {audit.commune}, {audit.region}
                      </p>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-xs font-black ${
                      audit.niveauCertification === 'A_PLUS' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' :
                      audit.niveauCertification === 'A' ? 'bg-blue-100 text-blue-900 border border-blue-300' :
                      'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}>
                      Rang {audit.niveauCertification.replace('_', '+')}
                    </span>
                  </div>

                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex justify-between items-baseline">
                    <span className="text-xs font-bold text-stone-600">Score Audit National :</span>
                    <span className="text-lg font-black text-emerald-700">{audit.scoreTotalSur100} / 100</span>
                  </div>

                  {/* Barres de conformité par domaine */}
                  <div className="space-y-1 text-[11px] pt-1 border-t border-stone-100">
                    <div className="flex justify-between">
                      <span className="text-stone-600">Pédagogie (max 30) :</span>
                      <strong>{audit.scoresParDomaine.pedagogie.note} pts</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-600">Infrastructures & WASH (max 20) :</span>
                      <strong>{audit.scoresParDomaine.infrastructuresHygiene.note} pts</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-600">Conformité UNESCO ODD 4 :</span>
                      <strong className="text-purple-700">{audit.conformiteInternationale.unescoOdd4Pct}%</strong>
                    </div>
                  </div>

                  <div className="text-[10px] text-stone-400 pt-1 flex justify-between">
                    <span>Audit du {audit.dateDernierAudit}</span>
                    <span className="text-emerald-700 font-semibold">{audit.inspecteurNom}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. ONGLET 2 : GRILLE D'AUDIT D'INSPECTION (25 CRITÈRES)                   */}
      {/* ========================================================================= */}
      {activeTab === 'GRILLES_AUDIT' && (
        <div 
          className="p-6 rounded-2xl border bg-white shadow-xs space-y-6"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4" style={{ borderColor: theme.colors.borderColorHex }}>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-stone-100 text-stone-800">
                  {currentAudit.codeUEI}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  currentAudit.niveauCertification === 'A_PLUS' ? 'bg-emerald-100 text-emerald-900' : 'bg-blue-100 text-blue-900'
                }`}>
                  Rang {currentAudit.niveauCertification.replace('_', '+')} ({currentAudit.scoreTotalSur100} / 100)
                </span>
              </div>
              <h3 className={`text-lg font-black ${theme.colors.textPrimary} mt-1`}>
                Grille d'Audit d'Inspection Pédagogique & Administrative : {currentAudit.nomEtablissement}
              </h3>
              <p className="text-xs text-stone-500">
                Mission d'inspection N° {currentAudit.numeroMission} · Inspecteur Référent : {currentAudit.inspecteurNom} ({currentAudit.inspecteurTitre})
              </p>
            </div>

            <button
              onClick={handleExportPvAuditPdf}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-emerald-700 hover:bg-emerald-800"
            >
              <FileDown className="w-4 h-4" />
              Imprimer PV d'Audit Officiel (PDF)
            </button>
          </div>

          {/* Synthèse des 5 Domaines */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Object.entries(currentAudit.scoresParDomaine).map(([key, dom]) => (
              <div key={key} className="p-3 rounded-xl border bg-stone-50/50 space-y-1 text-center" style={{ borderColor: theme.colors.borderColorHex }}>
                <span className="text-[10px] font-bold text-stone-500 block truncate">{dom.label}</span>
                <div className="text-lg font-black text-emerald-700">{dom.note} / {dom.max}</div>
                <div className="text-[10px] text-stone-400">{Math.round((dom.note / dom.max) * 100)}% conforme</div>
              </div>
            ))}
          </div>

          {/* Tableau Détaillé des Critères d'Inspection */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-stone-50 text-stone-700 uppercase font-mono text-[10px] border-y border-stone-200">
                <tr>
                  <th className="py-2.5 px-3">Code / Domaine</th>
                  <th className="py-2.5 px-3">Libellé du Critère & Référence Légale</th>
                  <th className="py-2.5 px-3">Standard</th>
                  <th className="py-2.5 px-3 text-center">Pondération</th>
                  <th className="py-2.5 px-3 text-center">Note</th>
                  <th className="py-2.5 px-3 text-center">Statut</th>
                  <th className="py-2.5 px-3">Preuve & Constat d'Inspection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {currentAudit.criteres.map(crit => (
                  <tr key={crit.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-stone-900">
                      <div>{crit.code}</div>
                      <span className="text-[9px] text-stone-500 font-normal">{crit.domaine}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-stone-900">{crit.libelle}</div>
                      <span className="text-[10px] text-stone-500 italic">{crit.normeLegale}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800">
                        {crit.standard.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono">
                      /{crit.scoreMax}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-700">
                      {crit.noteAttribuee}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        crit.statut === 'CONFORME' ? 'bg-emerald-100 text-emerald-900' :
                        crit.statut === 'PARTIEL' ? 'bg-amber-100 text-amber-900' :
                        'bg-rose-100 text-rose-900'
                      }`}>
                        {crit.statut === 'CONFORME' ? '✓ Conforme' : crit.statut === 'PARTIEL' ? 'Partiel' : 'Non Conforme'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 max-w-xs text-[11px] text-stone-600">
                      <div className="font-semibold text-stone-800">{crit.constatInspecteur}</div>
                      <div className="text-[10px] text-stone-500 mt-0.5">Preuve : {crit.preuveExigee}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. ONGLET 3 : PLANS DE REDRESSEMENT & MESURES CORRECTIVES                 */}
      {/* ========================================================================= */}
      {activeTab === 'PLANS_REDRESSEMENT' && (
        <div 
          className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <h3 className={`font-bold text-base ${theme.colors.textPrimary} flex items-center gap-2`}>
              <Clock className="w-5 h-5 text-amber-600" />
              Plans de Redressement & Suivi des Mises en Demeure (Délais Réglementaires)
            </h3>
            <p className="text-xs text-stone-500">
              Notification des réserves d'inspection avec assignation des responsables et date limite de régularisation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {audits.flatMap(a => a.nonConformitesCritiques.map(nc => ({ ...nc, etabNom: a.nomEtablissement, uei: a.codeUEI }))).map((action, idx) => (
              <div 
                key={idx}
                className="p-4 rounded-xl border bg-stone-50/50 space-y-2.5"
                style={{ borderColor: theme.colors.borderColorHex }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-stone-800">
                    Critère {action.critereCode} · {action.etabNom}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    action.gravite === 'CRITIQUE' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {action.gravite}
                  </span>
                </div>

                <div className="text-xs text-stone-800">
                  <strong>Constat d'infraction :</strong> {action.description}
                </div>

                <div className="p-2.5 rounded-lg bg-white border border-stone-200 text-xs">
                  <span className="font-bold text-emerald-800">Mesure Corrective Exigée : </span>
                  {action.actionCorrectiveExigee}
                </div>

                <div className="flex justify-between items-center text-[11px] text-stone-500 pt-1 border-t border-stone-200">
                  <span>Échéance : <strong>{action.echeanceDate}</strong> ({action.delaiJours} jours)</span>
                  <span className="font-bold text-blue-700">{action.responsableNom}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. ONGLET 4 : TABLEAU PRÉDICTIF IA (5 ANS SALLES & ENSEIGNANTS)           */}
      {/* ========================================================================= */}
      {activeTab === 'PREDICTIF_IA' && (
        <div className="animate-fade-in">
          <PredictiveDemographicDashboard />
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MODALE : NOUVEL AUDIT D'INSPECTION                                     */}
      {/* ========================================================================= */}
      {showNewAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-xl rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Formulaire Officiel d'Audit d'Inspection Pédagogique
                </h3>
              </div>
              <button onClick={() => setShowNewAuditModal(false)} className="p-1 rounded-lg hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewAudit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Nom de l'Établissement (*)</label>
                  <input
                    type="text"
                    required
                    value={newAuditForm.nomEtablissement}
                    onChange={(e) => setNewAuditForm({ ...newAuditForm, nomEtablissement: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Code UEI (*)</label>
                  <input
                    type="text"
                    required
                    value={newAuditForm.codeUEI}
                    onChange={(e) => setNewAuditForm({ ...newAuditForm, codeUEI: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Région</label>
                  <select
                    value={newAuditForm.region}
                    onChange={(e) => setNewAuditForm({ ...newAuditForm, region: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  >
                    <option value="Tahoua">Tahoua</option>
                    <option value="Niamey">Niamey</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Commune</label>
                  <input
                    type="text"
                    value={newAuditForm.commune}
                    onChange={(e) => setNewAuditForm({ ...newAuditForm, commune: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Type Établissement</label>
                  <select
                    value={newAuditForm.typeEtablissement}
                    onChange={(e) => setNewAuditForm({ ...newAuditForm, typeEtablissement: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  >
                    <option value="PRIMAIRE">Primaire</option>
                    <option value="COLLEGE">Collège</option>
                    <option value="LYCEE">Lycée</option>
                    <option value="COMPLEXE_FRANCO_ARABE">Franco-Arabe</option>
                    <option value="TECHNIQUE_FPT">Technique FPT</option>
                  </select>
                </div>
              </div>

              {/* Barème de Notation par Domaine */}
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                <span className="font-bold text-stone-700 block">Grille de Notation Chiffrée (Total sur 100) :</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-600 font-semibold mb-0.5">
                      1. Pédagogie & Réussite (Max 30) :
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={newAuditForm.notePedagogie}
                      onChange={(e) => setNewAuditForm({ ...newAuditForm, notePedagogie: Number(e.target.value) })}
                      className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-600 font-semibold mb-0.5">
                      2. Corps Enseignant (Max 20) :
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={newAuditForm.noteCorpsEnseignant}
                      onChange={(e) => setNewAuditForm({ ...newAuditForm, noteCorpsEnseignant: Number(e.target.value) })}
                      className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-600 font-semibold mb-0.5">
                      3. Infrastructures & WASH (Max 20) :
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={newAuditForm.noteInfrastructures}
                      onChange={(e) => setNewAuditForm({ ...newAuditForm, noteInfrastructures: Number(e.target.value) })}
                      className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-600 font-semibold mb-0.5">
                      4. Gouvernance COGES (Max 15) :
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="15"
                      value={newAuditForm.noteGouvernance}
                      onChange={(e) => setNewAuditForm({ ...newAuditForm, noteGouvernance: Number(e.target.value) })}
                      className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-stone-600 font-semibold mb-0.5">
                    5. Protection, Inclusion Genre & EDI (Max 15) :
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={newAuditForm.noteProtection}
                    onChange={(e) => setNewAuditForm({ ...newAuditForm, noteProtection: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-mono font-bold"
                  />
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-stone-200">
                  <span className="font-bold text-stone-800">Score Total Estimé :</span>
                  <span className="text-base font-black text-emerald-700">
                    {newAuditForm.notePedagogie + newAuditForm.noteCorpsEnseignant + newAuditForm.noteInfrastructures + newAuditForm.noteGouvernance + newAuditForm.noteProtection} / 100
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Avis de Clôture de l'Inspecteur</label>
                <textarea
                  rows={2}
                  value={newAuditForm.observationsInspecteur}
                  onChange={(e) => setNewAuditForm({ ...newAuditForm, observationsInspecteur: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowNewAuditModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer bg-emerald-700 hover:bg-emerald-800"
                >
                  Calculer Score & Homologuer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
