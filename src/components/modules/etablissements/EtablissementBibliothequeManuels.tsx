import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  PlusCircle,
  Search,
  Filter,
  FileDown,
  Printer,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Building2,
  Users,
  GraduationCap,
  Calendar,
  X,
  BadgeCheck,
  ChevronRight,
  Package,
  Layers,
  Award
} from 'lucide-react';
import { SahelianThemeConfig } from '../../../context/ThemeContext';
import {
  MatiereScolaire,
  NiveauClasse,
  ManuelScolaireItem,
  PretManuelEleve,
  DotationBibliothequeItem,
  MANUELS_SCOLAIRES_INITIAL,
  PRETS_MANUELS_INITIAL,
  DOTATIONS_BIBLIOTHEQUE_INITIAL
} from '../../../data/bibliothequeManuelsData';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { FicheDetailleeEtablissement } from '../../../data/etablissementsDetailData';

interface EtablissementBibliothequeManuelsProps {
  etablissementId: string;
  etablissementNom: string;
  currentEtab: FicheDetailleeEtablissement;
  theme: SahelianThemeConfig;
  onShowToast: (msg: string) => void;
}

export const EtablissementBibliothequeManuels: React.FC<EtablissementBibliothequeManuelsProps> = ({
  etablissementId,
  etablissementNom,
  currentEtab,
  theme,
  onShowToast
}) => {
  // Onglet interne de la bibliothèque
  const [activeBibTab, setActiveBibTab] = useState<'REPERTOIRE' | 'PRETS_ELEVES' | 'RESTITUTIONS_QUITUS' | 'DOTATIONS_MINISTERIELLES'>('REPERTOIRE');

  // Données locales modifiables
  const [manuels, setManuels] = useState<ManuelScolaireItem[]>(MANUELS_SCOLAIRES_INITIAL);
  const [prets, setPrets] = useState<PretManuelEleve[]>(PRETS_MANUELS_INITIAL);
  const [dotations, setDotations] = useState<DotationBibliothequeItem[]>(DOTATIONS_BIBLIOTHEQUE_INITIAL);

  // Filtres Répertoire
  const [searchManuelQuery, setSearchManuelQuery] = useState<string>('');
  const [filterMatiere, setFilterMatiere] = useState<string>('TOUTES');
  const [filterNiveau, setFilterNiveau] = useState<string>('TOUS');

  // Filtres Prêts
  const [searchPretQuery, setSearchPretQuery] = useState<string>('');
  const [filterStatutPret, setFilterStatutPret] = useState<'TOUS' | 'EN_COURS' | 'EN_RETARD' | 'RESTITUE' | 'AVARIE_COGES'>('TOUS');

  // Modales
  const [showAddManuelModal, setShowAddManuelModal] = useState<boolean>(false);
  const [showNouveauPretModal, setShowNouveauPretModal] = useState<boolean>(false);
  const [selectedPretForRetour, setSelectedPretForRetour] = useState<PretManuelEleve | null>(null);

  // Formulaire d'ajout de manuel
  const [newManuelForm, setNewManuelForm] = useState<Partial<ManuelScolaireItem>>({
    codeInventaire: `BIB-MEN-${Date.now().toString().slice(-4)}`,
    isbn: `978-2-84129-${Math.floor(100 + Math.random() * 900)}-${Math.floor(Math.random() * 9)}`,
    titre: '',
    auteur: 'Collectif National des Enseignants du Niger',
    matiere: 'FRANCAIS',
    niveau: 'CM2',
    cycle: 'PRIMAIRE',
    editeur: 'INDAP - Éditions du Sahel',
    programmeAnnee: 'Programme Révisé 2024',
    quantiteTotale: 50,
    quantiteDisponible: 50,
    quantitePretee: 0,
    quantiteDegradee: 0,
    seuilSecurite: 15,
    etatGeneral: 'NEUF',
    armoireEmplacement: 'Armoire Principale',
    valeurUnitaireFCFA: 4000
  });

  // Formulaire de nouveau prêt
  const [newPretForm, setNewPretForm] = useState<{
    manuelId: string;
    eleveNomComplet: string;
    eleveIne: string;
    eleveClasse: string;
    tuteurNom: string;
    tuteurTelephone: string;
    dateEcheanceRetour: string;
    etatInitial: 'NEUF' | 'BON' | 'PASSABLE';
    enseignantResponsable: string;
    observations: string;
  }>({
    manuelId: MANUELS_SCOLAIRES_INITIAL[0]?.id || '',
    eleveNomComplet: '',
    eleveIne: '',
    eleveClasse: currentEtab.classes[0]?.nom || 'CM2 A',
    tuteurNom: '',
    tuteurTelephone: '',
    dateEcheanceRetour: '2027-06-15',
    etatInitial: 'BON',
    enseignantResponsable: 'M. Ousmane Kane (Responsable Bibliothèque)',
    observations: 'Prêt individuel annuel avec engagement de conservation.'
  });

  // Formulaire de retour de prêt
  const [retourForm, setRetourForm] = useState<{
    etatRetour: 'CONFORME' | 'DEGRADE_MINEUR' | 'DEGRADE_MAJEUR' | 'PERDU';
    penaliteFCFA: number;
    observations: string;
  }>({
    etatRetour: 'CONFORME',
    penaliteFCFA: 0,
    observations: 'Restitution en bon état constatée par la commission COGES.'
  });

  // Ratios et statistiques de la bibliothèque
  const statsBibliotheque = useMemo(() => {
    const totalExemplaires = manuels.reduce((acc, m) => acc + m.quantiteTotale, 0);
    const totalPretes = manuels.reduce((acc, m) => acc + m.quantitePretee, 0);
    const totalDegrades = manuels.reduce((acc, m) => acc + m.quantiteDegradee, 0);
    const totalDisponibles = manuels.reduce((acc, m) => acc + m.quantiteDisponible, 0);

    const pretsEnRetard = prets.filter(p => p.statut === 'EN_RETARD').length;
    const pretsEnCours = prets.filter(p => p.statut === 'EN_COURS').length;
    const pretsRestitues = prets.filter(p => p.statut === 'RESTITUE').length;

    // Calcul du ratio Manuel/Élève en Mathématiques et Français
    const totalElevesEtab = currentEtab.classes?.reduce((acc, c) => acc + (c.effectifEleves || (c.eleves?.length || 0)), 0) || 320;
    const manuelsMaths = manuels.filter(m => m.matiere === 'MATHEMATIQUES').reduce((acc, m) => acc + m.quantiteTotale, 0);
    const manuelsFrancais = manuels.filter(m => m.matiere === 'FRANCAIS').reduce((acc, m) => acc + m.quantiteTotale, 0);

    const ratioMaths = totalElevesEtab > 0 ? (manuelsMaths / totalElevesEtab).toFixed(2) : '1.0';
    const ratioFrancais = totalElevesEtab > 0 ? (manuelsFrancais / totalElevesEtab).toFixed(2) : '1.0';

    const tauxRotation = totalExemplaires > 0 ? Math.round((totalPretes / totalExemplaires) * 100) : 0;

    return {
      totalExemplaires,
      totalPretes,
      totalDegrades,
      totalDisponibles,
      pretsEnRetard,
      pretsEnCours,
      pretsRestitues,
      ratioMaths,
      ratioFrancais,
      tauxRotation
    };
  }, [manuels, prets, currentEtab]);

  // Filtrage du répertoire des manuels
  const filteredManuels = useMemo(() => {
    return manuels.filter(m => {
      const matchSearch = searchManuelQuery === '' ||
        m.titre.toLowerCase().includes(searchManuelQuery.toLowerCase()) ||
        m.auteur.toLowerCase().includes(searchManuelQuery.toLowerCase()) ||
        m.codeInventaire.toLowerCase().includes(searchManuelQuery.toLowerCase()) ||
        m.isbn.toLowerCase().includes(searchManuelQuery.toLowerCase());

      const matchMatiere = filterMatiere === 'TOUTES' || m.matiere === filterMatiere;
      const matchNiveau = filterNiveau === 'TOUS' || m.niveau === filterNiveau;

      return matchSearch && matchMatiere && matchNiveau;
    });
  }, [manuels, searchManuelQuery, filterMatiere, filterNiveau]);

  // Filtrage des prêts
  const filteredPrets = useMemo(() => {
    return prets.filter(p => {
      const matchSearch = searchPretQuery === '' ||
        p.eleveNom.toLowerCase().includes(searchPretQuery.toLowerCase()) ||
        p.elevePrenom.toLowerCase().includes(searchPretQuery.toLowerCase()) ||
        p.eleveIne.toLowerCase().includes(searchPretQuery.toLowerCase()) ||
        p.manuelTitre.toLowerCase().includes(searchPretQuery.toLowerCase()) ||
        p.numeroBordereauPret.toLowerCase().includes(searchPretQuery.toLowerCase());

      const matchStatut = filterStatutPret === 'TOUS' || p.statut === filterStatutPret;

      return matchSearch && matchStatut;
    });
  }, [prets, searchPretQuery, filterStatutPret]);

  // Ajout d'un nouveau manuel
  const handleSaveManuel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newManuelForm.titre?.trim()) return;

    const item: ManuelScolaireItem = {
      id: `MAN-${Date.now().toString().slice(-4)}`,
      codeInventaire: newManuelForm.codeInventaire || `BIB-MEN-${Date.now().toString().slice(-4)}`,
      isbn: newManuelForm.isbn || '978-2-84129-999-0',
      titre: newManuelForm.titre.trim(),
      auteur: newManuelForm.auteur || 'Collectif MEN Niger',
      matiere: newManuelForm.matiere || 'FRANCAIS',
      niveau: newManuelForm.niveau || 'CM2',
      cycle: newManuelForm.cycle || 'PRIMAIRE',
      editeur: newManuelForm.editeur || 'INDAP - Niamey',
      programmeAnnee: newManuelForm.programmeAnnee || 'Programme 2024',
      quantiteTotale: Number(newManuelForm.quantiteTotale) || 30,
      quantiteDisponible: Number(newManuelForm.quantiteTotale) || 30,
      quantitePretee: 0,
      quantiteDegradee: 0,
      seuilSecurite: Number(newManuelForm.seuilSecurite) || 10,
      etatGeneral: newManuelForm.etatGeneral || 'NEUF',
      armoireEmplacement: newManuelForm.armoireEmplacement || 'Armoire Principale',
      valeurUnitaireFCFA: Number(newManuelForm.valeurUnitaireFCFA) || 3500
    };

    setManuels(prev => [item, ...prev]);
    setShowAddManuelModal(false);
    onShowToast(`Manuel scolaire "${item.titre}" enregistré avec succès au catalogue.`);
  };

  // Attribution d'un nouveau prêt
  const handleSaveNouveauPret = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPretForm.eleveNomComplet.trim()) return;

    const selectedManuel = manuels.find(m => m.id === newPretForm.manuelId);
    if (!selectedManuel || selectedManuel.quantiteDisponible <= 0) {
      onShowToast('Attention : aucun exemplaire disponible pour ce manuel.');
      return;
    }

    const parts = newPretForm.eleveNomComplet.trim().split(' ');
    const nom = parts[0] || 'Nom';
    const prenom = parts.slice(1).join(' ') || 'Prénom';

    const newPret: PretManuelEleve = {
      id: `PRT-${Date.now().toString().slice(-4)}`,
      numeroBordereauPret: `BORD-PRET-2026-${Date.now().toString().slice(-4)}`,
      manuelId: selectedManuel.id,
      manuelTitre: selectedManuel.titre,
      manuelMatiere: selectedManuel.matiere,
      codeExemplaire: `EX-${selectedManuel.matiere.slice(0, 3)}-${Date.now().toString().slice(-3)}`,
      eleveId: `EL-${Date.now().toString().slice(-4)}`,
      eleveIne: newPretForm.eleveIne || `1978202500${Math.floor(1000 + Math.random() * 9000)}X`,
      eleveNom: nom,
      elevePrenom: prenom,
      eleveClasse: newPretForm.eleveClasse,
      tuteurNom: newPretForm.tuteurNom || 'Tuteur Légal',
      tuteurTelephone: newPretForm.tuteurTelephone || '+227 90 00 00 00',
      dateEmprunt: new Date().toISOString().split('T')[0],
      dateEcheanceRetour: newPretForm.dateEcheanceRetour || '2027-06-15',
      etatInitial: newPretForm.etatInitial,
      statut: 'EN_COURS',
      quitusDelivre: false,
      enseignantResponsable: newPretForm.enseignantResponsable,
      observations: newPretForm.observations
    };

    // Mise à jour des stocks du manuel
    setManuels(prev => prev.map(m => {
      if (m.id === selectedManuel.id) {
        return {
          ...m,
          quantiteDisponible: Math.max(0, m.quantiteDisponible - 1),
          quantitePretee: m.quantitePretee + 1
        };
      }
      return m;
    }));

    setPrets(prev => [newPret, ...prev]);
    setShowNouveauPretModal(false);
    onShowToast(`Prêt attribué à ${newPret.elevePrenom} ${newPret.eleveNom}. Bordereau n° ${newPret.numeroBordereauPret} généré.`);
  };

  // Enregistrement de la restitution
  const handleConfirmRetour = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPretForRetour) return;

    const isDegrade = retourForm.etatRetour === 'DEGRADE_MAJEUR' || retourForm.etatRetour === 'PERDU';
    const statutFinal = isDegrade ? 'AVARIE_COGES' : 'RESTITUE';

    setPrets(prev => prev.map(p => {
      if (p.id === selectedPretForRetour.id) {
        return {
          ...p,
          dateRetourEffective: new Date().toISOString().split('T')[0],
          etatRetour: retourForm.etatRetour,
          statut: statutFinal,
          penaliteFCFA: retourForm.penaliteFCFA,
          quitusDelivre: !isDegrade,
          observations: retourForm.observations
        };
      }
      return p;
    }));

    // Réajustement des stocks de manuels
    setManuels(prev => prev.map(m => {
      if (m.id === selectedPretForRetour.manuelId) {
        return {
          ...m,
          quantitePretee: Math.max(0, m.quantitePretee - 1),
          quantiteDisponible: isDegrade ? m.quantiteDisponible : m.quantiteDisponible + 1,
          quantiteDegradee: isDegrade ? m.quantiteDegradee + 1 : m.quantiteDegradee
        };
      }
      return m;
    }));

    setSelectedPretForRetour(null);
    onShowToast(`Restitution du manuel enregistrée. Quitus ${!isDegrade ? 'accordé' : 'bloqué pour pénalité COGES'}.`);
  };

  // Export PDF du Registre de la Bibliothèque
  const handleExportRegistrePdf = () => {
    try {
      const title = `REGISTRE OFFICIEL DU FONDS DOCUMENTAIRE & GESTION DES MANUELS`;
      const subtitle = `Établissement: ${currentEtab.nom} (${currentEtab.codeUEI}) - Référence Loi N° 98-12 & Décret N° 2021-349/PRN`;

      const columns = [
        { header: 'CODE INV.', key: 'code', width: 1.8 },
        { header: 'TITRE DU MANUEL SCOLAIRE', key: 'titre', width: 3.2 },
        { header: 'MATIÈRE', key: 'matiere', width: 1.6 },
        { header: 'NIVEAU', key: 'niveau', width: 1.1, align: 'center' as const },
        { header: 'TOTAL', key: 'total', width: 1.1, align: 'right' as const },
        { header: 'DISPO.', key: 'dispo', width: 1.1, align: 'right' as const },
        { header: 'PRÊTÉS', key: 'prete', width: 1.1, align: 'right' as const },
        { header: 'AVARIÉS', key: 'degrade', width: 1.1, align: 'right' as const },
        { header: 'EMPLACEMENT', key: 'emplacement', width: 2.0 }
      ];

      const data = manuels.map(m => ({
        code: m.codeInventaire,
        titre: m.titre,
        matiere: m.matiere.replace('_', ' '),
        niveau: m.niveau,
        total: m.quantiteTotale.toString(),
        dispo: m.quantiteDisponible.toString(),
        prete: m.quantitePretee.toString(),
        degrade: m.quantiteDegradee.toString(),
        emplacement: m.armoireEmplacement
      }));

      const metrics = [
        { label: 'Total Ouvrages Répertoriés', value: statsBibliotheque.totalExemplaires.toString(), sublabel: 'Fonds documentaire physique' },
        { label: 'Exemplaires en Prêt Élèves', value: statsBibliotheque.totalPretes.toString(), sublabel: `Taux de rotation: ${statsBibliotheque.tauxRotation}%` },
        { label: 'Ratio Manuel/Élève (Maths)', value: statsBibliotheque.ratioMaths, sublabel: 'Norme ministérielle: 1.0' },
        { label: 'Ratio Manuel/Élève (Français)', value: statsBibliotheque.ratioFrancais, sublabel: 'Norme ministérielle: 1.0' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title,
        subtitle,
        category: 'GESTION PÉDAGOGIQUE & BIBLIOTHÈQUE SCOLAIRE',
        referenceCode: `REG-BIB-MEN-${Date.now().toString().slice(-5)}`,
        legalBase: 'Circulaire MEN/DGE fixant le cadre national de gestion des bibliothèques et centres de documentation scolaires',
        columns,
        data,
        metrics,
        themeColor: 'OCRE',
        orientation: 'landscape',
        signataireAutorite: 'Le Documentaliste & Le Chef d’Établissement',
        signataireTitre: 'Commission de Gestion de la Bibliothèque Scolaire',
        includeSeal: true,
        filename: `SIGEA_Registre_Bibliotheque_${currentEtab.codeUEI}.pdf`
      });

      onShowToast('Registre officiel de la bibliothèque scolaire exporté en PDF.');
    } catch (err) {
      console.error(err);
      onShowToast('Erreur lors de l’export PDF du registre de la bibliothèque.');
    }
  };

  // Export PDF du Registre des Prêts
  const handleExportPretsPdf = () => {
    try {
      const title = `REGISTRE OFFICIEL DES PRÊTS DE MANUELS SCOLAIRES AUX ÉLÈVES`;
      const subtitle = `Établissement: ${currentEtab.nom} - Année Scolaire 2026-2027 - Traçabilité Zéro Perte`;

      const columns = [
        { header: 'BORDEREAU N°', key: 'bordereau', width: 2.0 },
        { header: 'ÉLÈVE BÉNÉFICIAIRE', key: 'eleve', width: 2.5 },
        { header: 'INE ÉLÈVE', key: 'ine', width: 1.8 },
        { header: 'CLASSE', key: 'classe', width: 1.2, align: 'center' as const },
        { header: 'MANUEL ATTRIBUÉ', key: 'manuel', width: 3.0 },
        { header: 'DATE PRÊT', key: 'datePret', width: 1.4, align: 'center' as const },
        { header: 'ÉCHÉANCE', key: 'echeance', width: 1.4, align: 'center' as const },
        { header: 'STATUT DU PRÊT', key: 'statut', width: 1.6, align: 'center' as const }
      ];

      const data = prets.map(p => ({
        bordereau: p.numeroBordereauPret,
        eleve: `${p.eleveNom} ${p.elevePrenom}`,
        ine: p.eleveIne,
        classe: p.eleveClasse,
        manuel: p.manuelTitre,
        datePret: p.dateEmprunt,
        echeance: p.dateEcheanceRetour,
        statut: p.statut === 'EN_COURS' ? '🟢 En cours' :
                p.statut === 'EN_RETARD' ? '🔴 EN RETARD' :
                p.statut === 'RESTITUE' ? '✓ Restitué' : '⚠️ Avarie / Pénalité'
      }));

      MinisterialPdfExportService.exportTableToPdf({
        title,
        subtitle,
        category: 'TRAÇABILITÉ MINISTÉRIELLE DES MANUELS PRÊTÉS',
        referenceCode: `REG-PRETS-${Date.now().toString().slice(-5)}`,
        legalBase: 'Arrêté ministériel relatif à la garde et à la restitution des manuels scolaires prêtés à titre gracieux',
        columns,
        data,
        orientation: 'landscape',
        themeColor: 'EMERAUDE',
        includeSeal: true,
        signataireAutorite: 'Le Président du Bureau COGES & Le Titulaire',
        signataireTitre: 'Comité de Suivi du Manuel Scolaire',
        filename: `SIGEA_Prets_Manuels_${currentEtab.codeUEI}.pdf`
      });

      onShowToast('Registre nominatif des prêts exporté en PDF.');
    } catch (err) {
      console.error(err);
      onShowToast('Erreur lors de l’export PDF des prêts.');
    }
  };

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. EN-TÊTE DU SOUS-MODULE BIBLIOTHÈQUE SCOLAIRE                           */}
      {/* ========================================================================= */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: theme.colors.borderColorHex }}>
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl text-white shadow-xs" style={{ backgroundColor: theme.colors.accentPrimary }}>
                <BookOpen className="w-5 h-5" />
              </span>
              <div>
                <h2 className={`text-lg font-black ${theme.colors.textPrimary}`}>
                  Sous-Module Bibliothèque Scolaire & Prêts de Manuels
                </h2>
                <p className={`text-xs ${theme.colors.textSecondary}`}>
                  {currentEtab.nom} ({currentEtab.codeUEI}) · Décret N° 2021-349/PRN et Programme National des Manuels Scolaires INDAP.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAddManuelModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              + Nouveau Manuel
            </button>

            <button
              onClick={() => setShowNouveauPretModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
              style={{ backgroundColor: '#0D8738' }}
            >
              <Users className="w-4 h-4" />
              + Prêter un Manuel
            </button>

            <button
              onClick={handleExportRegistrePdf}
              className="px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-300 text-stone-700 bg-white hover:bg-stone-50 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <FileDown className="w-4 h-4 text-emerald-700" />
              Exporter Registre (PDF)
            </button>

            <button
              onClick={handleExportPretsPdf}
              className="px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-300 text-stone-700 bg-white hover:bg-stone-50 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Printer className="w-4 h-4 text-amber-700" />
              Bordereaux de Prêts (PDF)
            </button>
          </div>
        </div>

        {/* 4 Indicateurs Métiers Clés de la Bibliothèque */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className={`p-3.5 rounded-xl border ${theme.colors.bgCardAlt} ${theme.colors.border}`}>
            <span className={`text-[11px] font-bold ${theme.colors.textMuted} block`}>Fonds Documentaire Total</span>
            <span className={`text-2xl font-black ${theme.colors.textPrimary} mt-0.5 block`}>
              {statsBibliotheque.totalExemplaires}
            </span>
            <span className="text-[10px] text-stone-500">
              {statsBibliotheque.totalDisponibles} disponibles en rayon
            </span>
          </div>

          <div className={`p-3.5 rounded-xl border ${theme.colors.bgCardAlt} ${theme.colors.border}`}>
            <span className={`text-[11px] font-bold ${theme.colors.textMuted} block`}>Manuels en Prêt Actif</span>
            <span className={`text-2xl font-black ${theme.colors.textPrimary} mt-0.5 block`}>
              {statsBibliotheque.totalPretes}
            </span>
            <span className="text-[10px] text-stone-500">
              Taux de rotation : {statsBibliotheque.tauxRotation}%
            </span>
          </div>

          <div className={`p-3.5 rounded-xl border ${theme.colors.bgCardAlt} ${theme.colors.border}`}>
            <span className={`text-[11px] font-bold ${theme.colors.textMuted} block`}>Ratio Manuel/Élève (Maths)</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className={`text-2xl font-black ${
                Number(statsBibliotheque.ratioMaths) >= 1.0 ? 'text-emerald-700' : 'text-amber-700'
              }`}>
                {statsBibliotheque.ratioMaths}
              </span>
              <span className="text-[10px] text-stone-500 font-bold">/ 1.0 requis</span>
            </div>
            <span className="text-[10px] text-stone-500">
              {Number(statsBibliotheque.ratioMaths) >= 1.0 ? '✓ Norme atteinte' : 'Déficit partiel'}
            </span>
          </div>

          <div className={`p-3.5 rounded-xl border ${
            statsBibliotheque.pretsEnRetard > 0 ? 'bg-rose-50 border-rose-300' : `${theme.colors.bgCardAlt} ${theme.colors.border}`
          }`}>
            <span className={`text-[11px] font-bold ${statsBibliotheque.pretsEnRetard > 0 ? 'text-rose-800' : theme.colors.textMuted} block`}>
              Retards de Restitution
            </span>
            <span className={`text-2xl font-black ${statsBibliotheque.pretsEnRetard > 0 ? 'text-rose-900' : theme.colors.textPrimary} mt-0.5 block`}>
              {statsBibliotheque.pretsEnRetard}
            </span>
            <span className={`text-[10px] ${statsBibliotheque.pretsEnRetard > 0 ? 'text-rose-700 font-bold' : 'text-stone-500'}`}>
              {statsBibliotheque.pretsEnRetard > 0 ? 'Relances tuteurs requises' : 'Aucun retard'}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. ONGLETS DE NAVIGATION DU SOUS-MODULE                                   */}
      {/* ========================================================================= */}
      <div 
        className="flex flex-wrap gap-2 border-b pb-1"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <button
          onClick={() => setActiveBibTab('REPERTOIRE')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeBibTab === 'REPERTOIRE'
              ? 'text-white shadow-xs'
              : 'text-stone-600 bg-stone-100 hover:bg-stone-200'
          }`}
          style={{ backgroundColor: activeBibTab === 'REPERTOIRE' ? theme.colors.accentPrimary : undefined }}
        >
          <BookOpen className="w-4 h-4" />
          1. Répertoire du Fonds Documentaire ({manuels.length} titres)
        </button>

        <button
          onClick={() => setActiveBibTab('PRETS_ELEVES')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeBibTab === 'PRETS_ELEVES'
              ? 'text-white shadow-xs'
              : 'text-stone-600 bg-stone-100 hover:bg-stone-200'
          }`}
          style={{ backgroundColor: activeBibTab === 'PRETS_ELEVES' ? theme.colors.accentPrimary : undefined }}
        >
          <Users className="w-4 h-4" />
          2. Suivi Nominatif des Prêts aux Élèves ({prets.length})
        </button>

        <button
          onClick={() => setActiveBibTab('RESTITUTIONS_QUITUS')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeBibTab === 'RESTITUTIONS_QUITUS'
              ? 'text-white shadow-xs'
              : 'text-stone-600 bg-stone-100 hover:bg-stone-200'
          }`}
          style={{ backgroundColor: activeBibTab === 'RESTITUTIONS_QUITUS' ? theme.colors.accentPrimary : undefined }}
        >
          <RotateCcw className="w-4 h-4" />
          3. Restitutions, Quitus & État d’Usure
        </button>

        <button
          onClick={() => setActiveBibTab('DOTATIONS_MINISTERIELLES')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeBibTab === 'DOTATIONS_MINISTERIELLES'
              ? 'text-white shadow-xs'
              : 'text-stone-600 bg-stone-100 hover:bg-stone-200'
          }`}
          style={{ backgroundColor: activeBibTab === 'DOTATIONS_MINISTERIELLES' ? theme.colors.accentPrimary : undefined }}
        >
          <Package className="w-4 h-4" />
          4. Bordereaux de Dotation INDAP / DRFM ({dotations.length})
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 3. CONTENU ONGLET 1: RÉPERTOIRE DES MANUELS SCOLAIRES                     */}
      {/* ========================================================================= */}
      {activeBibTab === 'REPERTOIRE' && (
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          {/* Barre de recherche et filtres de matière / niveau */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher par titre, auteur, code inventaire ou ISBN..."
                value={searchManuelQuery}
                onChange={(e) => setSearchManuelQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-white text-stone-900 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterMatiere}
                onChange={(e) => setFilterMatiere(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
              >
                <option value="TOUTES">Toutes Disciplines</option>
                <option value="FRANCAIS">Français</option>
                <option value="MATHEMATIQUES">Mathématiques</option>
                <option value="SCIENCES_PHYSIQUES">Physique-Chimie</option>
                <option value="SVT">SVT (Biologie/Géologie)</option>
                <option value="HISTOIRE_GEO">Histoire-Géographie</option>
                <option value="ANGLAIS">Anglais</option>
                <option value="PHILOSOPHIE">Philosophie</option>
                <option value="EDUCATION_CIVIQUE">Éducation Civique</option>
              </select>

              <select
                value={filterNiveau}
                onChange={(e) => setFilterNiveau(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
              >
                <option value="TOUS">Tous Niveaux</option>
                <option value="CM2">CM2</option>
                <option value="6EME">6ème</option>
                <option value="4EME">4ème</option>
                <option value="3EME">3ème</option>
                <option value="TLE">Terminale</option>
              </select>
            </div>
          </div>

          {/* Tableau Répertoire des Manuels */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${theme.colors.border} ${theme.colors.bgCardAlt} ${theme.colors.textSecondary} font-bold`}>
                  <th className="py-2.5 px-3">Code / ISBN</th>
                  <th className="py-2.5 px-3">Titre de l'Ouvrage & Auteur</th>
                  <th className="py-2.5 px-3">Discipline</th>
                  <th className="py-2.5 px-3 text-center">Niveau</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-3 text-right">Dispo.</th>
                  <th className="py-2.5 px-3 text-right">Prêtés</th>
                  <th className="py-2.5 px-3">État</th>
                  <th className="py-2.5 px-3">Emplacement</th>
                  <th className="py-2.5 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredManuels.map((m) => {
                  const pctDispo = m.quantiteTotale > 0 ? Math.round((m.quantiteDisponible / m.quantiteTotale) * 100) : 0;
                  const isAlerteSecurite = m.quantiteDisponible <= m.seuilSecurite;
                  return (
                    <tr key={m.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-stone-700">
                        <div>{m.codeInventaire}</div>
                        <div className="text-[10px] text-stone-400 font-normal">{m.isbn}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <strong className="font-bold text-stone-900 block">{m.titre}</strong>
                        <span className="text-[11px] text-stone-500">{m.auteur} · {m.editeur}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-800">
                          {m.matiere.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-stone-800">
                        {m.niveau}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-stone-900">
                        {m.quantiteTotale}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className={`font-black ${isAlerteSecurite ? 'text-rose-700' : 'text-emerald-700'}`}>
                          {m.quantiteDisponible}
                        </span>
                        {isAlerteSecurite && (
                          <span className="block text-[9px] text-rose-600 font-bold uppercase">Seuil bas</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-blue-700">
                        {m.quantitePretee}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          m.etatGeneral === 'NEUF' || m.etatGeneral === 'TRES_BON' ? 'bg-emerald-100 text-emerald-800' :
                          m.etatGeneral === 'BON' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {m.etatGeneral.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-stone-600 text-[11px]">
                        {m.armoireEmplacement}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => {
                            setNewPretForm(prev => ({ ...prev, manuelId: m.id }));
                            setShowNouveauPretModal(true);
                          }}
                          disabled={m.quantiteDisponible <= 0}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            m.quantiteDisponible > 0
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                              : 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed'
                          }`}
                        >
                          Prêter
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. CONTENU ONGLET 2: SUIVI NOMINATIF DES PRÊTS AUX ÉLÈVES                  */}
      {/* ========================================================================= */}
      {activeBibTab === 'PRETS_ELEVES' && (
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher un élève, INE, bordereau ou titre de livre..."
                value={searchPretQuery}
                onChange={(e) => setSearchPretQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-white text-stone-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={filterStatutPret}
                onChange={(e) => setFilterStatutPret(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
              >
                <option value="TOUS">Tous les Prêts</option>
                <option value="EN_COURS">En cours régulier</option>
                <option value="EN_RETARD">🔴 En retard de restitution</option>
                <option value="RESTITUE">✓ Restitué conforme</option>
                <option value="AVARIE_COGES">⚠️ Avarie / Pénalité COGES</option>
              </select>
            </div>
          </div>

          {/* Tableau des Prêts */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${theme.colors.border} ${theme.colors.bgCardAlt} ${theme.colors.textSecondary} font-bold`}>
                  <th className="py-2.5 px-3">Bordereau / Date</th>
                  <th className="py-2.5 px-3">Élève & Classe</th>
                  <th className="py-2.5 px-3">Manuel Scolaire</th>
                  <th className="py-2.5 px-3">Tuteur Légal</th>
                  <th className="py-2.5 px-3 text-center">Échéance</th>
                  <th className="py-2.5 px-3 text-center">Statut</th>
                  <th className="py-2.5 px-3">Enseignant</th>
                  <th className="py-2.5 px-3 text-center">Restitution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredPrets.map((p) => {
                  const isRetard = p.statut === 'EN_RETARD';
                  return (
                    <tr key={p.id} className={`hover:bg-amber-50/40 transition-colors ${isRetard ? 'bg-rose-50/50' : ''}`}>
                      <td className="py-2.5 px-3">
                        <strong className="font-mono text-stone-800 block">{p.numeroBordereauPret}</strong>
                        <span className="text-[10px] text-stone-400">Prêté le {p.dateEmprunt}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <strong className="font-bold text-stone-900 block">{p.elevePrenom} {p.eleveNom}</strong>
                        <span className="text-[10px] text-stone-500 font-mono">INE: {p.eleveIne} · {p.eleveClasse}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <strong className="text-stone-900 block">{p.manuelTitre}</strong>
                        <span className="text-[10px] text-stone-500">Exemplaire: {p.codeExemplaire} ({p.etatInitial})</span>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">
                        <div>{p.tuteurNom}</div>
                        <div className="text-[10px] text-stone-500">{p.tuteurTelephone}</div>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`font-mono font-bold ${isRetard ? 'text-rose-700' : 'text-stone-700'}`}>
                          {p.dateEcheanceRetour}
                        </span>
                        {isRetard && (
                          <span className="block text-[9px] text-rose-600 font-bold uppercase animate-pulse">Échu</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          p.statut === 'EN_COURS' ? 'bg-blue-100 text-blue-800' :
                          p.statut === 'EN_RETARD' ? 'bg-rose-100 text-rose-800' :
                          p.statut === 'RESTITUE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {p.statut === 'EN_COURS' ? 'En cours' :
                           p.statut === 'EN_RETARD' ? 'EN RETARD' :
                           p.statut === 'RESTITUE' ? 'Restitué' : 'Avarie COGES'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-stone-600 text-[11px]">
                        {p.enseignantResponsable}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {p.statut === 'RESTITUE' ? (
                          <span className="text-emerald-700 font-bold flex items-center justify-center gap-1">
                            <BadgeCheck className="w-4 h-4" /> Quitus OK
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedPretForRetour(p);
                              setRetourForm({
                                etatRetour: 'CONFORME',
                                penaliteFCFA: 0,
                                observations: 'Restitution normale enregistrée.'
                              });
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition-all cursor-pointer"
                          >
                            Restituer
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. CONTENU ONGLET 3: RESTITUTIONS & QUITUS COGES                          */}
      {/* ========================================================================= */}
      {activeBibTab === 'RESTITUTIONS_QUITUS' && (
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
              Procédures de Restitution, Quitus & Réparations du Fonds Documentaire
            </h3>
            <p className={`text-xs ${theme.colors.textSecondary} mt-0.5`}>
              En fin de trimestre ou d'année scolaire, chaque manuel fait l'objet d'un examen d'usure par le comité COGES pour la délivrance du quitus scolaire.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 space-y-2">
              <span className="font-bold text-xs text-emerald-900 block">1. Restitution Conforme</span>
              <p className="text-xs text-emerald-800">
                L'ouvrage est restitué complet et en bon état d'usage. Délivrance immédiate du certificat ministériel de décharge (Quitus de manuel scolaire).
              </p>
              <div className="text-[11px] font-bold text-emerald-900 pt-1">
                Total cette année : {prets.filter(p => p.statut === 'RESTITUE').length} quitus accordés
              </div>
            </div>

            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 space-y-2">
              <span className="font-bold text-xs text-amber-900 block">2. Dégradation Mineure</span>
              <p className="text-xs text-amber-800">
                Pages froissées ou couverture décollée. L'atelier de reliure du COGES prend en charge la remise en état aux frais de la caisse d'entretien scolaire.
              </p>
              <div className="text-[11px] font-bold text-amber-900 pt-1">
                Atelier reliure : 8 manuels restaurés
              </div>
            </div>

            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/60 space-y-2">
              <span className="font-bold text-xs text-rose-900 block">3. Perte ou Destruction</span>
              <p className="text-xs text-rose-800">
                Application du barème forfaitaire COGES pour le remplacement de l'exemplaire par le parent d'élève selon la valeur faciale INDAP homologuée.
              </p>
              <div className="text-[11px] font-bold text-rose-900 pt-1">
                Barème moyen : 3 500 à 5 000 FCFA
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. CONTENU ONGLET 4: DOTATIONS MINISTÉRIELLES (INDAP / DRFM)               */}
      {/* ========================================================================= */}
      {activeBibTab === 'DOTATIONS_MINISTERIELLES' && (
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
              Bordereaux de Dotations Ministérielles & Réceptions Officielles
            </h3>
            <p className={`text-xs ${theme.colors.textSecondary} mt-0.5`}>
              Bordereaux de livraison émis par l'INDAP et la Direction des Ressources Financières et du Matériel (DRFM) du Ministère de l'Éducation Nationale.
            </p>
          </div>

          <div className="space-y-3">
            {dotations.map((dot) => (
              <div 
                key={dot.id}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-mono text-sm text-stone-900">{dot.numeroBordereau}</strong>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {dot.statutControle.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs text-stone-600 mt-1">
                    Date de réception : <strong>{dot.dateReception}</strong> · Source : <strong>{dot.sourceDotation.replace('_', ' ')}</strong> · Réf. PV : <strong>{dot.procesVerbalRef}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-base font-black text-stone-900 block">{dot.totalManuels} manuels</span>
                    <span className="text-[10px] text-stone-500">Intégrés au registre</span>
                  </div>
                  <button
                    onClick={() => onShowToast(`Bordereau de dotation ${dot.numeroBordereau} archivé et conforme.`)}
                    className="p-2 rounded-xl bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer shadow-xs"
                    title="Imprimer PV de Réception"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. MODALE : AJOUTER UN NOUVEAU MANUEL SCOLAIRE AU CATALOGUE                */}
      {/* ========================================================================= */}
      {showAddManuelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-lg rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Enregistrer un Nouveau Manuel Scolaire
                </h3>
              </div>
              <button 
                onClick={() => setShowAddManuelModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveManuel} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">Titre Officiel du Manuel (*)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Le Flamboyant - Lecture & Expression Française CM2"
                  value={newManuelForm.titre}
                  onChange={(e) => setNewManuelForm({ ...newManuelForm, titre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Discipline / Matière</label>
                  <select
                    value={newManuelForm.matiere}
                    onChange={(e) => setNewManuelForm({ ...newManuelForm, matiere: e.target.value as MatiereScolaire })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
                  >
                    <option value="FRANCAIS">Français</option>
                    <option value="MATHEMATIQUES">Mathématiques</option>
                    <option value="SCIENCES_PHYSIQUES">Physique-Chimie</option>
                    <option value="SVT">SVT</option>
                    <option value="HISTOIRE_GEO">Histoire-Géo</option>
                    <option value="ANGLAIS">Anglais</option>
                    <option value="PHILOSOPHIE">Philosophie</option>
                    <option value="EDUCATION_CIVIQUE">Éducation Civique</option>
                  </select>
                </div>

                <div>
                  <label className="block text-stone-600 font-bold mb-1">Niveau / Classe</label>
                  <select
                    value={newManuelForm.niveau}
                    onChange={(e) => setNewManuelForm({ ...newManuelForm, niveau: e.target.value as NiveauClasse })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
                  >
                    <option value="CI">CI</option>
                    <option value="CP">CP</option>
                    <option value="CE1">CE1</option>
                    <option value="CE2">CE2</option>
                    <option value="CM1">CM1</option>
                    <option value="CM2">CM2</option>
                    <option value="6EME">6ème</option>
                    <option value="5EME">5ème</option>
                    <option value="4EME">4ème</option>
                    <option value="3EME">3ème</option>
                    <option value="2NDE">Seconde</option>
                    <option value="1ERE">Première</option>
                    <option value="TLE">Terminale</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Éditeur / Agrément</label>
                  <input
                    type="text"
                    value={newManuelForm.editeur}
                    onChange={(e) => setNewManuelForm({ ...newManuelForm, editeur: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Auteur / Commission</label>
                  <input
                    type="text"
                    value={newManuelForm.auteur}
                    onChange={(e) => setNewManuelForm({ ...newManuelForm, auteur: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Quantité Dotée (*)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newManuelForm.quantiteTotale}
                    onChange={(e) => setNewManuelForm({ ...newManuelForm, quantiteTotale: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-bold text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Seuil Réassort</label>
                  <input
                    type="number"
                    min={0}
                    value={newManuelForm.seuilSecurite}
                    onChange={(e) => setNewManuelForm({ ...newManuelForm, seuilSecurite: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-bold text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Valeur FCFA</label>
                  <input
                    type="number"
                    min={0}
                    value={newManuelForm.valeurUnitaireFCFA}
                    onChange={(e) => setNewManuelForm({ ...newManuelForm, valeurUnitaireFCFA: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-bold text-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Emplacement / Armoire de Rangement</label>
                <input
                  type="text"
                  value={newManuelForm.armoireEmplacement}
                  onChange={(e) => setNewManuelForm({ ...newManuelForm, armoireEmplacement: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddManuelModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Enregistrer l'Ouvrage
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. MODALE : ATTRIBUER UN PRÊT DE MANUEL À UN ÉLÈVE                         */}
      {/* ========================================================================= */}
      {showNouveauPretModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-lg rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Attribuer un Manuel Scolaire à un Élève
                </h3>
              </div>
              <button 
                onClick={() => setShowNouveauPretModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNouveauPret} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">Sélectionner l'Ouvrage (*)</label>
                <select
                  required
                  value={newPretForm.manuelId}
                  onChange={(e) => setNewPretForm({ ...newPretForm, manuelId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                >
                  {manuels.map(m => (
                    <option key={m.id} value={m.id} disabled={m.quantiteDisponible <= 0}>
                      {m.titre} ({m.matiere} {m.niveau}) - {m.quantiteDisponible} dispo.
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Nom & Prénom de l'Élève (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Moussa Amina"
                    value={newPretForm.eleveNomComplet}
                    onChange={(e) => setNewPretForm({ ...newPretForm, eleveNomComplet: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Classe d'Affectation (*)</label>
                  <input
                    type="text"
                    required
                    value={newPretForm.eleveClasse}
                    onChange={(e) => setNewPretForm({ ...newPretForm, eleveClasse: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Nom du Tuteur Légal (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: M. Moussa Idrissa"
                    value={newPretForm.tuteurNom}
                    onChange={(e) => setNewPretForm({ ...newPretForm, tuteurNom: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Téléphone Tuteur (*)</label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex: +227 96 11 22 33"
                    value={newPretForm.tuteurTelephone}
                    onChange={(e) => setNewPretForm({ ...newPretForm, tuteurTelephone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Date d'Échéance de Restitution (*)</label>
                  <input
                    type="date"
                    required
                    value={newPretForm.dateEcheanceRetour}
                    onChange={(e) => setNewPretForm({ ...newPretForm, dateEcheanceRetour: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">État du Livre à l'Emprunt</label>
                  <select
                    value={newPretForm.etatInitial}
                    onChange={(e) => setNewPretForm({ ...newPretForm, etatInitial: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                  >
                    <option value="NEUF">Neuf</option>
                    <option value="BON">Bon état</option>
                    <option value="PASSABLE">Passable (Couvert)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Observations / Engagement</label>
                <textarea
                  rows={2}
                  value={newPretForm.observations}
                  onChange={(e) => setNewPretForm({ ...newPretForm, observations: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowNouveauPretModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer bg-emerald-700 hover:bg-emerald-800"
                >
                  Valider le Prêt & Émettre Bordereau
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. MODALE : RESTITUTION DU MANUEL & CONTRÔLE COGES                        */}
      {/* ========================================================================= */}
      {selectedPretForRetour && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-amber-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Restitution de Manuel Scolaire
                </h3>
              </div>
              <button 
                onClick={() => setSelectedPretForRetour(null)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-stone-50 rounded-xl space-y-1 border border-stone-200 text-stone-700">
              <div>Élève : <strong>{selectedPretForRetour.elevePrenom} {selectedPretForRetour.eleveNom}</strong> ({selectedPretForRetour.eleveClasse})</div>
              <div>Manuel : <strong>{selectedPretForRetour.manuelTitre}</strong></div>
              <div>Bordereau : <span className="font-mono">{selectedPretForRetour.numeroBordereauPret}</span></div>
            </div>

            <form onSubmit={handleConfirmRetour} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">Constat de l'État au Retour (*)</label>
                <select
                  value={retourForm.etatRetour}
                  onChange={(e) => {
                    const val = e.target.value as any;
                    setRetourForm({
                      ...retourForm,
                      etatRetour: val,
                      penaliteFCFA: val === 'PERDU' ? 4000 : val === 'DEGRADE_MAJEUR' ? 2000 : 0
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                >
                  <option value="CONFORME">✓ Conforme & Intact (Quitus accordé)</option>
                  <option value="DEGRADE_MINEUR">Dégradé mineur (Prise en charge reliure COGES)</option>
                  <option value="DEGRADE_MAJEUR">⚠️ Dégradation majeure (Pénalité COGES)</option>
                  <option value="PERDU">🔴 Manuel Perdu (Remboursement tuteur requis)</option>
                </select>
              </div>

              {retourForm.penaliteFCFA > 0 && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 space-y-1">
                  <span className="font-bold text-rose-900 block">Pénalité de Remplacement COGES :</span>
                  <div className="text-rose-800 font-bold text-base font-mono">
                    {retourForm.penaliteFCFA.toLocaleString('fr-FR')} FCFA
                  </div>
                  <p className="text-[10px] text-rose-700">
                    Montant fixé selon la grille tarifaire INDAP/MEN pour l'achat d'un exemplaire neuf.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-stone-600 font-bold mb-1">Observations / Visa du Contrôleur</label>
                <textarea
                  rows={2}
                  value={retourForm.observations}
                  onChange={(e) => setRetourForm({ ...retourForm, observations: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setSelectedPretForRetour(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer bg-emerald-700 hover:bg-emerald-800"
                >
                  Valider la Restitution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
