import React, { useState, useMemo } from 'react';
import { 
  Heart, 
  Stethoscope, 
  ShieldCheck, 
  Syringe, 
  AlertCircle, 
  PlusCircle, 
  Search, 
  CheckCircle2, 
  Calendar, 
  PhoneCall, 
  Clock, 
  FileText, 
  X, 
  Building2, 
  AlertTriangle,
  Activity,
  UserCheck,
  SlidersHorizontal,
  Download,
  Printer,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  TrendingUp,
  MapPin,
  Shield,
  Layers,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { SanteScolaireAnalyticsDashboard } from './SanteScolaireAnalyticsDashboard';
import { 
  FicheMedicaleEleve, 
  PharmacieUrgenceItem, 
  CampagneVaccinationItem, 
  ConsultationSante, 
  VaccinationEleve 
} from '../../../data/etablissementsSanteInventaireData';
import { FicheDetailleeEtablissement } from '../../../data/etablissementsDetailData';
import { SahelianThemeConfig } from '../../../context/ThemeContext';

export interface EtablissementSanteScolaireProps {
  etablissementId: string;
  etablissementNom: string;
  santeInfo: {
    centreSanteNom: string;
    typeStructureSante: string;
    distanceKm: number;
    medecinOuMajorReferent: string;
    telephoneUrgenceAmbulance: string;
  };
  allEtablissements?: FicheDetailleeEtablissement[];
  allElevesMedical?: Record<string, FicheMedicaleEleve[]>;
  allPharmacieStock?: Record<string, PharmacieUrgenceItem[]>;
  elevesMedical: FicheMedicaleEleve[];
  pharmacieStock: PharmacieUrgenceItem[];
  campagnesVaccination: CampagneVaccinationItem[];
  onSelectEtablissement?: (etabId: string) => void;
  onUpdateElevesMedical: (updated: FicheMedicaleEleve[]) => void;
  onUpdatePharmacie: (updated: PharmacieUrgenceItem[]) => void;
  theme: SahelianThemeConfig;
  onShowToast: (msg: string) => void;
}

export const EtablissementSanteScolaire: React.FC<EtablissementSanteScolaireProps> = ({
  etablissementId,
  etablissementNom,
  santeInfo,
  allEtablissements = [],
  allElevesMedical = {},
  allPharmacieStock = {},
  elevesMedical,
  pharmacieStock,
  campagnesVaccination,
  onSelectEtablissement,
  onUpdateElevesMedical,
  onUpdatePharmacie,
  theme,
  onShowToast
}) => {
  // Onglet principal de Santé Scolaire
  const [santeTab, setSanteTab] = useState<'RECAPITULATIF_ETABLISSEMENTS' | 'DOSSIERS_MEDICAUX' | 'VACCINATIONS_PEV' | 'PHARMACIE_URGENCE' | 'DASHBOARD_GRAPHIQUE'>('RECAPITULATIF_ETABLISSEMENTS');
  
  // Filtres Dossiers Médicaux
  const [searchEleveQuery, setSearchEleveQuery] = useState<string>('');
  const [filterClasse, setFilterClasse] = useState<string>('TOUTES');

  // Filtres Tableau Récapitulatif
  const [recapSearchQuery, setRecapSearchQuery] = useState<string>('');
  const [recapFilterRegion, setRecapFilterRegion] = useState<string>('TOUTES');
  const [recapFilterStatut, setRecapFilterStatut] = useState<'TOUS' | 'ALERTES_VACCINS' | 'ALERTES_PHARMACIE' | 'CONFORME'>('TOUS');

  // Filtres Pharmacie
  const [filterPharmacieCat, setFilterPharmacieCat] = useState<string>('TOUS');
  const [onlyPharmacieAlerts, setOnlyPharmacieAlerts] = useState<boolean>(false);

  // Modals
  const [selectedEleveForConsultation, setSelectedEleveForConsultation] = useState<FicheMedicaleEleve | null>(null);
  const [selectedEleveForVaccin, setSelectedEleveForVaccin] = useState<FicheMedicaleEleve | null>(null);
  const [showAddMedocModal, setShowAddMedocModal] = useState<boolean>(false);
  const [showAddEleveModal, setShowAddEleveModal] = useState<boolean>(false);
  const [editingEleveMedical, setEditingEleveMedical] = useState<FicheMedicaleEleve | null>(null);
  const [adjustingMedocItem, setAdjustingMedocItem] = useState<PharmacieUrgenceItem | null>(null);
  const [adjustQty, setAdjustQty] = useState<number>(5);
  const [adjustType, setAdjustType] = useState<'ENTREE' | 'SORTIE'>('ENTREE');
  const [adjustMotif, setAdjustMotif] = useState<string>('');

  // Formulaire nouvelle consultation
  const [consultForm, setConsultForm] = useState<Partial<ConsultationSante>>({
    motif: '',
    symptomes: '',
    soinsAdministres: '',
    medicamentsDonnes: '',
    soignantNom: 'Référent Santé Scolaire',
    decision: 'RETOUR_CLASSE'
  });

  // Formulaire mise à jour vaccin
  const [vaccinForm, setVaccinForm] = useState<{
    nomVaccin: string;
    dose: string;
    statut: 'ADMINISTRE' | 'A_FAIRE' | 'RETARD_CRITIQUE' | 'EXEMPTE';
    dateAdministration: string;
    centreVaccinateur: string;
    lotNumero?: string;
    prochainRappelDate?: string;
  }>({
    nomVaccin: 'BCG (Tuberculose)',
    dose: 'Dose unique',
    statut: 'ADMINISTRE',
    dateAdministration: new Date().toISOString().split('T')[0],
    centreVaccinateur: santeInfo.centreSanteNom || 'CSI Référent',
    lotNumero: 'LOT-PEV-2025-01',
    prochainRappelDate: ''
  });

  // Formulaire ajout médicament
  const [medocForm, setMedocForm] = useState<Partial<PharmacieUrgenceItem>>({
    designation: '',
    categorie: 'ANALGESIQUE',
    forme: 'Boîte',
    quantiteStock: 10,
    unite: 'Boîtes',
    seuilAlerteMin: 5,
    datePeremption: '2027-12-31',
    lotNumero: 'LOT-2025'
  });

  // Formulaire nouvelle fiche médicale élève
  const [newEleveForm, setNewEleveForm] = useState<{
    nom: string;
    prenom: string;
    genre: 'M' | 'F';
    classeNom: string;
    ine: string;
    dateNaissance: string;
    groupeSanguin: string;
    electrophorese: 'AA' | 'AS' | 'SS' | 'AC' | 'SC' | 'NON_TESTE';
    allergiesText: string;
    pathologiesText: string;
    acuiteVisuelle: 'NORMALE' | 'DEFICIT_MODERE' | 'LUNETTES_REQUISES' | 'NON_TESTEE';
    aptitudeSport: 'APTE' | 'DISPENSE_TEMPORAIRE' | 'DISPENSE_ANNUELLE';
    antecedentsText: string;
    personneAContacterNom: string;
    personneAContacterTel: string;
  }>({
    nom: '',
    prenom: '',
    genre: 'M',
    classeNom: 'CM2 Section A',
    ine: `1978${new Date().getFullYear()}${Math.floor(100000 + Math.random() * 900000)}N`,
    dateNaissance: '2014-05-10',
    groupeSanguin: 'O+',
    electrophorese: 'AA',
    allergiesText: '',
    pathologiesText: '',
    acuiteVisuelle: 'NORMALE',
    aptitudeSport: 'APTE',
    antecedentsText: '',
    personneAContacterNom: '',
    personneAContacterTel: '+227 '
  });

  // Statistiques Santé Établissement Actuel
  const statsSante = useMemo(() => {
    const totalElevesSuivis = elevesMedical.length;
    let vaccinsComplets = 0;
    let retardsVaccinaux = 0;
    let totalAllergies = 0;

    elevesMedical.forEach(el => {
      const aRetard = el.vaccinations.some(v => v.statut === 'RETARD_CRITIQUE');
      if (aRetard) retardsVaccinaux++;
      else vaccinsComplets++;
      if (el.allergies && el.allergies.length > 0) totalAllergies++;
    });

    const tauxCouvertureVaccinale = totalElevesSuivis > 0 
      ? Math.round((vaccinsComplets / totalElevesSuivis) * 100) 
      : 95;

    const rupturesPharmacie = pharmacieStock.filter(p => p.quantiteStock <= p.seuilAlerteMin);
    const perimesProches = pharmacieStock.filter(p => {
      const perDate = new Date(p.datePeremption);
      const diffDays = (perDate.getTime() - Date.now()) / (1000 * 3600 * 24);
      return diffDays <= 90;
    });

    return {
      totalElevesSuivis,
      tauxCouvertureVaccinale,
      retardsVaccinaux,
      totalAllergies,
      rupturesPharmacie: rupturesPharmacie.length,
      perimesProches: perimesProches.length
    };
  }, [elevesMedical, pharmacieStock]);

  // Liste des classes uniques pour le filtre
  const listeClasses = useMemo(() => {
    const set = new Set<string>();
    elevesMedical.forEach(e => {
      if (e.classeNom) set.add(e.classeNom);
    });
    return Array.from(set);
  }, [elevesMedical]);

  // Filtrage élèves dans la vue détaillée
  const filteredEleves = useMemo(() => {
    return elevesMedical.filter(el => {
      const matchClasse = filterClasse === 'TOUTES' || el.classeNom === filterClasse;
      const matchQuery = searchEleveQuery === '' ||
        el.nom.toLowerCase().includes(searchEleveQuery.toLowerCase()) ||
        el.prenom.toLowerCase().includes(searchEleveQuery.toLowerCase()) ||
        el.ine.toLowerCase().includes(searchEleveQuery.toLowerCase()) ||
        el.groupeSanguin.toLowerCase().includes(searchEleveQuery.toLowerCase());
      return matchClasse && matchQuery;
    });
  }, [elevesMedical, filterClasse, searchEleveQuery]);

  // Filtrage pharmacie
  const filteredPharmacie = useMemo(() => {
    return pharmacieStock.filter(med => {
      const matchCat = filterPharmacieCat === 'TOUS' || med.categorie === filterPharmacieCat;
      const isLow = med.quantiteStock <= med.seuilAlerteMin;
      const perDate = new Date(med.datePeremption);
      const isPerime = (perDate.getTime() - Date.now()) / (1000 * 3600 * 24) <= 90;
      const matchAlert = !onlyPharmacieAlerts || (isLow || isPerime);
      return matchCat && matchAlert;
    });
  }, [pharmacieStock, filterPharmacieCat, onlyPharmacieAlerts]);

  // Calcul du Tableau Récapitulatif par Établissement (Multi-Écoles)
  const recapitulatifParEtablissement = useMemo(() => {
    return allEtablissements.map(etab => {
      // Données médicales associées
      const eleves = allElevesMedical[etab.id] || (etab.id === etablissementId ? elevesMedical : []);
      const pharmacie = allPharmacieStock[etab.id] || (etab.id === etablissementId ? pharmacieStock : []);

      const effectifTotal = etab.effectifsConsolides.eleves.total;
      const dossiersCrees = eleves.length;
      
      let vaccinsComplets = 0;
      let retardsCritiques = 0;
      eleves.forEach(el => {
        const aRetard = el.vaccinations.some(v => v.statut === 'RETARD_CRITIQUE');
        if (aRetard) retardsCritiques++;
        else vaccinsComplets++;
      });

      // Taux calculé ou taux représentatif pour les effectifs non encore tous saisis
      const tauxVaccination = dossiersCrees > 0
        ? Math.round((vaccinsComplets / dossiersCrees) * 100)
        : (etab.typeEtablissement === 'PRIMAIRE' ? 94 : etab.typeEtablissement === 'COLLEGE' ? 91 : 88);

      const alertesPharmacie = pharmacie.filter(p => p.quantiteStock <= p.seuilAlerteMin).length;
      const perimesPharmacie = pharmacie.filter(p => {
        const d = new Date(p.datePeremption);
        return (d.getTime() - Date.now()) / (1000 * 3600 * 24) <= 90;
      }).length;

      // Statut sanitaire global
      let statutSanitaire: 'CONFORME' | 'VIGILANCE' | 'RISQUE_ELEVE' = 'CONFORME';
      if (retardsCritiques > 0 || alertesPharmacie > 0 || tauxVaccination < 90) {
        statutSanitaire = 'VIGILANCE';
      }
      if (tauxVaccination < 80 || alertesPharmacie >= 3) {
        statutSanitaire = 'RISQUE_ELEVE';
      }

      return {
        etablissement: etab,
        effectifTotal,
        dossiersCrees,
        tauxVaccination,
        retardsCritiques,
        articlesPharmacie: pharmacie.length,
        alertesPharmacie,
        perimesPharmacie,
        csiNom: etab.santeScolaire.centreSanteNom,
        csiDistance: etab.santeScolaire.distanceKm,
        csiAmbulance: etab.santeScolaire.telephoneUrgenceAmbulance,
        statutSanitaire
      };
    });
  }, [allEtablissements, allElevesMedical, allPharmacieStock, etablissementId, elevesMedical, pharmacieStock]);

  // Filtrage du Tableau Récapitulatif
  const filteredRecap = useMemo(() => {
    return recapitulatifParEtablissement.filter(item => {
      const matchRegion = recapFilterRegion === 'TOUTES' || item.etablissement.localisation.region === recapFilterRegion;
      const matchQuery = recapSearchQuery === '' ||
        item.etablissement.nom.toLowerCase().includes(recapSearchQuery.toLowerCase()) ||
        item.etablissement.codeUEI.toLowerCase().includes(recapSearchQuery.toLowerCase()) ||
        item.etablissement.localisation.commune.toLowerCase().includes(recapSearchQuery.toLowerCase());
      
      let matchStatut = true;
      if (recapFilterStatut === 'ALERTES_VACCINS') matchStatut = item.retardsCritiques > 0 || item.tauxVaccination < 90;
      if (recapFilterStatut === 'ALERTES_PHARMACIE') matchStatut = item.alertesPharmacie > 0;
      if (recapFilterStatut === 'CONFORME') matchStatut = item.statutSanitaire === 'CONFORME';

      return matchRegion && matchQuery && matchStatut;
    });
  }, [recapitulatifParEtablissement, recapFilterRegion, recapSearchQuery, recapFilterStatut]);

  // Statistiques Globales Réseau pour le Récapitulatif
  const statsGlobalesReseau = useMemo(() => {
    const totalEcoles = recapitulatifParEtablissement.length;
    const totalEleves = recapitulatifParEtablissement.reduce((acc, i) => acc + i.effectifTotal, 0);
    const totalDossiers = recapitulatifParEtablissement.reduce((acc, i) => acc + i.dossiersCrees, 0);
    const moyenneVaccinale = totalEcoles > 0
      ? Math.round(recapitulatifParEtablissement.reduce((acc, i) => acc + i.tauxVaccination, 0) / totalEcoles)
      : 92;
    const totalAlertesPharmacie = recapitulatifParEtablissement.reduce((acc, i) => acc + i.alertesPharmacie, 0);
    const ecolesConformes = recapitulatifParEtablissement.filter(i => i.statutSanitaire === 'CONFORME').length;

    return {
      totalEcoles,
      totalEleves,
      totalDossiers,
      moyenneVaccinale,
      totalAlertesPharmacie,
      ecolesConformes
    };
  }, [recapitulatifParEtablissement]);

  // Enregistrer nouvelle consultation
  const handleSaveConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEleveForConsultation || !consultForm.motif) return;

    const newConsult: ConsultationSante = {
      id: `CONS-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      heure: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      motif: consultForm.motif || 'Soin d’urgence',
      symptomes: consultForm.symptomes || 'Non précisés',
      soinsAdministres: consultForm.soinsAdministres || 'Soins de base',
      medicamentsDonnes: consultForm.medicamentsDonnes || 'Aucun',
      soignantNom: consultForm.soignantNom || 'Infirmière scolaire',
      decision: consultForm.decision || 'RETOUR_CLASSE'
    };

    const updated = elevesMedical.map(el => {
      if (el.id === selectedEleveForConsultation.id) {
        return {
          ...el,
          consultations: [newConsult, ...el.consultations]
        };
      }
      return el;
    });

    onUpdateElevesMedical(updated);
    setSelectedEleveForConsultation(null);
    setConsultForm({
      motif: '',
      symptomes: '',
      soinsAdministres: '',
      medicamentsDonnes: '',
      soignantNom: 'Référent Santé Scolaire',
      decision: 'RETOUR_CLASSE'
    });
    onShowToast(`Consultation médicale enregistrée pour ${selectedEleveForConsultation.prenom} ${selectedEleveForConsultation.nom}.`);
  };

  // Mettre à jour vaccination élève
  const handleSaveVaccination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEleveForVaccin) return;

    const newVaccin: VaccinationEleve = {
      vaccinId: `V-${Date.now()}`,
      nomVaccin: vaccinForm.nomVaccin,
      dose: vaccinForm.dose,
      statut: vaccinForm.statut,
      dateAdministration: vaccinForm.dateAdministration,
      centreVaccinateur: vaccinForm.centreVaccinateur,
      prochainRappelDate: vaccinForm.prochainRappelDate
    };

    const updated = elevesMedical.map(el => {
      if (el.id === selectedEleveForVaccin.id) {
        const existsIdx = el.vaccinations.findIndex(v => v.nomVaccin.toLowerCase().includes(vaccinForm.nomVaccin.toLowerCase()) || v.nomVaccin === vaccinForm.nomVaccin);
        const newVaccins = [...el.vaccinations];
        if (existsIdx >= 0) {
          newVaccins[existsIdx] = newVaccin;
        } else {
          newVaccins.push(newVaccin);
        }
        return {
          ...el,
          vaccinations: newVaccins
        };
      }
      return el;
    });

    onUpdateElevesMedical(updated);
    setSelectedEleveForVaccin(null);
    onShowToast(`Carnet vaccinal mis à jour pour ${selectedEleveForVaccin.prenom} ${selectedEleveForVaccin.nom}.`);
  };

  // Ajouter / Modifier Fiche Médicale Élève
  const handleSaveEleveMedical = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEleveForm.nom || !newEleveForm.prenom) return;

    const allergiesArray = newEleveForm.allergiesText
      ? newEleveForm.allergiesText.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const pathologiesArray = newEleveForm.pathologiesText
      ? newEleveForm.pathologiesText.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const antecedentsArray = newEleveForm.antecedentsText
      ? newEleveForm.antecedentsText.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    if (editingEleveMedical) {
      // Modification
      const updated = elevesMedical.map(el => {
        if (el.id === editingEleveMedical.id) {
          return {
            ...el,
            nom: newEleveForm.nom,
            prenom: newEleveForm.prenom,
            genre: newEleveForm.genre,
            classeNom: newEleveForm.classeNom,
            ine: newEleveForm.ine,
            dateNaissance: newEleveForm.dateNaissance,
            groupeSanguin: newEleveForm.groupeSanguin,
            electrophorese: newEleveForm.electrophorese,
            allergies: allergiesArray,
            pathologiesChroniques: pathologiesArray,
            acuiteVisuelle: newEleveForm.acuiteVisuelle,
            aptitudeSport: newEleveForm.aptitudeSport,
            antecedentsMedicaux: antecedentsArray,
            personneAContacterNom: newEleveForm.personneAContacterNom,
            personneAContacterTel: newEleveForm.personneAContacterTel
          };
        }
        return el;
      });

      onUpdateElevesMedical(updated);
      setEditingEleveMedical(null);
      setShowAddEleveModal(false);
      onShowToast(`Fiche médicale de ${newEleveForm.prenom} ${newEleveForm.nom} mise à jour avec succès.`);
    } else {
      // Création nouvelle fiche avec calendrier PEV complet initialisé
      const newDossier: FicheMedicaleEleve = {
        id: `MED-EL-${Date.now()}`,
        eleveId: `EL-${Date.now().toString().slice(-5)}`,
        ine: newEleveForm.ine,
        nom: newEleveForm.nom,
        prenom: newEleveForm.prenom,
        genre: newEleveForm.genre,
        classeNom: newEleveForm.classeNom,
        dateNaissance: newEleveForm.dateNaissance,
        groupeSanguin: newEleveForm.groupeSanguin,
        electrophorese: newEleveForm.electrophorese,
        allergies: allergiesArray,
        pathologiesChroniques: pathologiesArray,
        acuiteVisuelle: newEleveForm.acuiteVisuelle,
        aptitudeSport: newEleveForm.aptitudeSport,
        visiteAnnuelleRealisee: true,
        dateDerniereVisite: new Date().toISOString().split('T')[0],
        antecedentsMedicaux: antecedentsArray,
        personneAContacterNom: newEleveForm.personneAContacterNom,
        personneAContacterTel: newEleveForm.personneAContacterTel,
        vaccinations: [
          { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: newEleveForm.dateNaissance, centreVaccinateur: 'Maternité / CSI' },
          { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent (DTC-HepB-Hib)', dose: '3 Doses complètes', statut: 'ADMINISTRE', dateAdministration: newEleveForm.dateNaissance, centreVaccinateur: 'CSI' },
          { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite (VPO/VPI)', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: newEleveForm.dateNaissance, centreVaccinateur: 'CSI' },
          { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole (RR)', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: newEleveForm.dateNaissance, centreVaccinateur: 'CSI' },
          { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune (VAA)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: newEleveForm.dateNaissance, centreVaccinateur: 'CSI' },
          { vaccinId: 'V-MENA', nomVaccin: 'Méningite A (MenAfriVac)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne Nationale' },
          { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 10 ans', statut: 'ADMINISTRE', dateAdministration: new Date().toISOString().split('T')[0], centreVaccinateur: santeInfo.centreSanteNom },
          { vaccinId: 'V-HPV', nomVaccin: 'Papillomavirus Humain (HPV)', dose: 'Dose 1 / 2', statut: newEleveForm.genre === 'F' ? 'A_FAIRE' : 'EXEMPTE', prochainRappelDate: '2026-03-30' }
        ],
        consultations: []
      };

      onUpdateElevesMedical([newDossier, ...elevesMedical]);
      setShowAddEleveModal(false);
      onShowToast(`Nouvelle fiche médicale créée pour ${newEleveForm.prenom} ${newEleveForm.nom}.`);
    }
  };

  // Ouvrir modal édition pour un élève
  const handleOpenEditEleve = (el: FicheMedicaleEleve) => {
    setEditingEleveMedical(el);
    setNewEleveForm({
      nom: el.nom,
      prenom: el.prenom,
      genre: el.genre,
      classeNom: el.classeNom,
      ine: el.ine,
      dateNaissance: el.dateNaissance,
      groupeSanguin: el.groupeSanguin,
      electrophorese: el.electrophorese,
      allergiesText: el.allergies ? el.allergies.join(', ') : '',
      pathologiesText: el.pathologiesChroniques ? el.pathologiesChroniques.join(', ') : '',
      acuiteVisuelle: el.acuiteVisuelle,
      aptitudeSport: el.aptitudeSport,
      antecedentsText: el.antecedentsMedicaux ? el.antecedentsMedicaux.join(', ') : '',
      personneAContacterNom: el.personneAContacterNom || '',
      personneAContacterTel: el.personneAContacterTel || '+227 '
    });
    setShowAddEleveModal(true);
  };

  // Ouvrir modal création d'élève
  const handleOpenCreateEleve = () => {
    setEditingEleveMedical(null);
    setNewEleveForm({
      nom: '',
      prenom: '',
      genre: 'M',
      classeNom: listeClasses[0] || 'CM2 Section A',
      ine: `1978${new Date().getFullYear()}${Math.floor(100000 + Math.random() * 900000)}N`,
      dateNaissance: '2014-05-10',
      groupeSanguin: 'O+',
      electrophorese: 'AA',
      allergiesText: '',
      pathologiesText: '',
      acuiteVisuelle: 'NORMALE',
      aptitudeSport: 'APTE',
      antecedentsText: '',
      personneAContacterNom: '',
      personneAContacterTel: '+227 '
    });
    setShowAddEleveModal(true);
  };

  // Ajouter médicament
  const handleSaveMedoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medocForm.designation) return;

    const newMedoc: PharmacieUrgenceItem = {
      id: `MED-AUTO-${Date.now()}`,
      designation: medocForm.designation || 'Produit médical',
      categorie: medocForm.categorie || 'ANALGESIQUE',
      forme: medocForm.forme || 'Boîte',
      quantiteStock: Number(medocForm.quantiteStock) || 1,
      unite: medocForm.unite || 'Unités',
      seuilAlerteMin: Number(medocForm.seuilAlerteMin) || 2,
      datePeremption: medocForm.datePeremption || '2027-12-31',
      lotNumero: medocForm.lotNumero || 'LOT-2025',
      statut: (Number(medocForm.quantiteStock) || 0) <= (Number(medocForm.seuilAlerteMin) || 0) ? 'ALERTE_REAPPRO' : 'OPTIMAL'
    };

    onUpdatePharmacie([newMedoc, ...pharmacieStock]);
    setShowAddMedocModal(false);
    onShowToast(`Produit "${newMedoc.designation}" ajouté à la pharmacie d'urgence.`);
  };

  // Ajustement de stock médicament
  const handleApplyMedocAdjustment = () => {
    if (!adjustingMedocItem) return;
    const delta = adjustType === 'ENTREE' ? adjustQty : -adjustQty;
    const newQty = Math.max(0, adjustingMedocItem.quantiteStock + delta);

    const updated = pharmacieStock.map(p => {
      if (p.id === adjustingMedocItem.id) {
        return {
          ...p,
          quantiteStock: newQty,
          statut: newQty <= p.seuilAlerteMin ? 'ALERTE_REAPPRO' : 'OPTIMAL' as any
        };
      }
      return p;
    });

    onUpdatePharmacie(updated);
    setAdjustingMedocItem(null);
    onShowToast(`Stock de "${adjustingMedocItem.designation}" ajusté : nouveau stock = ${newQty} ${adjustingMedocItem.unite}.`);
  };

  // Export CSV du Tableau Récapitulatif
  const handleExportRecapCsv = () => {
    const headers = [
      'Code UEI',
      'Établissement',
      'Région',
      'Commune',
      'Type',
      'Effectif Élèves',
      'Fiches Médicales Saisies',
      'Taux Couverture Vaccinale (%)',
      'Retards Vaccinaux Critiques',
      'Articles Pharmacie',
      'Alertes Rupture Pharmacie',
      'CSI Référent',
      'Distance CSI (km)',
      'Statut Sanitaire'
    ];

    const rows = recapitulatifParEtablissement.map(item => [
      `"${item.etablissement.codeUEI}"`,
      `"${item.etablissement.nom}"`,
      `"${item.etablissement.localisation.region}"`,
      `"${item.etablissement.localisation.commune}"`,
      `"${item.etablissement.typeEtablissement}"`,
      item.effectifTotal,
      item.dossiersCrees,
      `${item.tauxVaccination}%`,
      item.retardsCritiques,
      item.articlesPharmacie,
      item.alertesPharmacie,
      `"${item.csiNom}"`,
      item.csiDistance,
      `"${item.statutSanitaire}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SIGEA_MEN_Sante_Scolaire_Recapitulatif_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('Tableau récapitulatif national de santé scolaire exporté en CSV.');
  };

  return (
    <div className="space-y-6">
      {/* 1. Bandeau Institutionnel de Santé Scolaire avec Couleurs Thématiques */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-xs relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex items-start gap-3.5">
          <div 
            className="p-3.5 rounded-2xl text-white shrink-0 mt-0.5 shadow-sm"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span 
                className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider"
                style={{ 
                  backgroundColor: theme.colors.accentLight || '#FDF6EE', 
                  color: theme.colors.accentPrimary 
                }}
              >
                Dispositif Républicain de Santé Scolaire
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
                Liaison CSI : {santeInfo.centreSanteNom} ({santeInfo.distanceKm} km)
              </span>
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${theme.colors.textSecondary} ${theme.colors.bgCardAlt}`}>
                Établissement sélectionné : <strong>{etablissementNom}</strong>
              </span>
            </div>
            <h2 className={`text-xl font-black ${theme.colors.textPrimary} mt-1`}>
              Santé Scolaire, Vaccinations Obligatoires (PEV) & Pharmacie d’Urgence
            </h2>
            <p className={`text-xs ${theme.colors.textSecondary} max-w-3xl mt-0.5`}>
              Historique médical individuel (groupe sanguin, drépanocytose, allergies), conformité vaccinale PEV par élève, gestion en temps réel des trousses d’urgence et tableau récapitulatif par établissement.
            </p>
          </div>
        </div>

        {/* Coordonnées d'Urgence Immédiate & Actions Globales */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="p-3 rounded-xl border bg-rose-50 border-rose-200 text-xs space-y-1">
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-rose-800 flex items-center gap-1.5">
                <PhoneCall className="w-4 h-4 text-rose-600" />
                Ligne Ambulance CSI 24/7 :
              </span>
              <span className="font-mono font-black text-xs text-rose-800 bg-white px-2 py-0.5 rounded border border-rose-300">
                {santeInfo.telephoneUrgenceAmbulance}
              </span>
            </div>
            <div className={`text-[11px] ${theme.colors.textSecondary}`}>
              Médecin Référent : <strong>{santeInfo.medecinOuMajorReferent}</strong>
            </div>
          </div>

          <button
            onClick={() => setSanteTab('DASHBOARD_GRAPHIQUE')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
            style={{ backgroundColor: '#0D8738' }}
          >
            <BarChart3 className="w-4 h-4" />
            Tableau de Bord Graphique (Recharts)
          </button>

          <button
            onClick={handleExportRecapCsv}
            className={`px-3 py-2 rounded-xl text-xs font-bold border ${theme.colors.border} bg-white ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt} flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer`}
          >
            <Download className="w-3.5 h-3.5" />
            Exporter Récapitulatif (CSV)
          </button>
        </div>
      </div>

      {/* 2. Cartes KPI de Santé Scolaire Réseau & Établissement */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div 
          className="p-4 rounded-xl border bg-white shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <span className={`text-xs font-bold ${theme.colors.textMuted} block`}>Élèves sous Suivi Médical</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-black ${theme.colors.textPrimary}`}>
              {statsSante.totalElevesSuivis} élèves
            </span>
            <span className={`text-[11px] ${theme.colors.textMuted}`}>
              (site actuel)
            </span>
          </div>
          <span className={`text-[11px] ${theme.colors.textMuted} mt-1 flex items-center gap-1`}>
            <UserCheck className={`w-3.5 h-3.5 ${theme.colors.textMuted}`} />
            Visite médicale annuelle 100%
          </span>
        </div>

        <div 
          className="p-4 rounded-xl border bg-white shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <span className={`text-xs font-bold ${theme.colors.textMuted} block`}>Couverture Vaccinale PEV</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-emerald-700">
              {statsSante.tauxCouvertureVaccinale}%
            </span>
            <span className={`text-[11px] ${theme.colors.textMuted} font-semibold`}>
              conforme OMS / MSP
            </span>
          </div>
          <div className={`w-full h-1.5 bg-amber-900/10 rounded-full mt-2 overflow-hidden`}>
            <div 
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${statsSante.tauxCouvertureVaccinale}%` }}
            />
          </div>
        </div>

        <div 
          className="p-4 rounded-xl border bg-white shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <span className={`text-xs font-bold ${theme.colors.textMuted} block`}>Retards Vaccinaux Critiques</span>
          <span 
            className="text-2xl font-black mt-1 block"
            style={{ color: statsSante.retardsVaccinaux > 0 ? '#C25E20' : '#0D8738' }}
          >
            {statsSante.retardsVaccinaux} élève(s)
          </span>
          <span className={`text-[11px] ${theme.colors.textMuted} mt-1 block`}>
            {statsSante.retardsVaccinaux === 0 ? '✅ Tous vaccins à jour' : '⚠️ Rappel d\'urgence requis'}
          </span>
        </div>

        <div 
          className="p-4 rounded-xl border bg-white shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <span className={`text-xs font-bold ${theme.colors.textMuted} block`}>Pharmacie d'Urgence Établissement</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-black ${theme.colors.textPrimary}`}>
              {pharmacieStock.length} produits
            </span>
            {statsSante.rupturesPharmacie > 0 && (
              <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                {statsSante.rupturesPharmacie} alerte(s)
              </span>
            )}
          </div>
          <span className={`text-[11px] ${theme.colors.textMuted} mt-1 block`}>
            Trousse et armoire opérationnelles
          </span>
        </div>
      </div>

      {/* 3. Sélecteur des 4 Sous-Onglets de Santé Scolaire */}
      <div 
        className="p-2 rounded-2xl border bg-white shadow-xs flex flex-wrap items-center gap-2"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <button
          onClick={() => setSanteTab('RECAPITULATIF_ETABLISSEMENTS')}
          className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-xs"
          style={{
            backgroundColor: santeTab === 'RECAPITULATIF_ETABLISSEMENTS' ? theme.colors.accentPrimary : '#F3F4F6',
            color: santeTab === 'RECAPITULATIF_ETABLISSEMENTS' ? '#FFFFFF' : '#374151'
          }}
        >
          <Building2 className="w-4 h-4" />
          1. Tableau Récapitulatif par Établissement ({recapitulatifParEtablissement.length})
        </button>

        <button
          onClick={() => setSanteTab('DOSSIERS_MEDICAUX')}
          className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-xs"
          style={{
            backgroundColor: santeTab === 'DOSSIERS_MEDICAUX' ? theme.colors.accentPrimary : '#F3F4F6',
            color: santeTab === 'DOSSIERS_MEDICAUX' ? '#FFFFFF' : '#374151'
          }}
        >
          <Heart className="w-4 h-4" />
          2. Fiches Médicales & Historique des Élèves ({elevesMedical.length})
        </button>

        <button
          onClick={() => setSanteTab('VACCINATIONS_PEV')}
          className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-xs"
          style={{
            backgroundColor: santeTab === 'VACCINATIONS_PEV' ? theme.colors.accentPrimary : '#F3F4F6',
            color: santeTab === 'VACCINATIONS_PEV' ? '#FFFFFF' : '#374151'
          }}
        >
          <Syringe className="w-4 h-4" />
          3. Calendrier Vaccinal Obligatoire (PEV)
        </button>

        <button
          onClick={() => setSanteTab('PHARMACIE_URGENCE')}
          className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-xs"
          style={{
            backgroundColor: santeTab === 'PHARMACIE_URGENCE' ? theme.colors.accentPrimary : '#F3F4F6',
            color: santeTab === 'PHARMACIE_URGENCE' ? '#FFFFFF' : '#374151'
          }}
        >
          <Activity className="w-4 h-4" />
          4. Armoire & Pharmacie d’Urgence ({pharmacieStock.length})
        </button>

        <button
          onClick={() => setSanteTab('DASHBOARD_GRAPHIQUE')}
          className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-xs"
          style={{
            backgroundColor: santeTab === 'DASHBOARD_GRAPHIQUE' ? '#0D8738' : '#F3F4F6',
            color: santeTab === 'DASHBOARD_GRAPHIQUE' ? '#FFFFFF' : '#374151'
          }}
        >
          <BarChart3 className="w-4 h-4" />
          5. Tableau de Bord Graphique (Recharts)
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SOUS-ONGLET 1: TABLEAU RÉCAPITULATIF PAR ÉTABLISSEMENT                     */}
      {/* ========================================================================= */}
      {santeTab === 'RECAPITULATIF_ETABLISSEMENTS' && (
        <div className="space-y-6">
          {/* Synthèse Réseau Santé Scolaire */}
          <div 
            className={`p-5 rounded-2xl border bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 shadow-xs space-y-4`}
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div>
                <h3 className={`font-bold text-base ${theme.colors.textPrimary} flex items-center gap-2`}>
                  <Building2 className="w-5 h-5 text-emerald-700" />
                  Tableau Récapitulatif National & Régional de la Santé Scolaire
                </h3>
                <p className={`text-xs ${theme.colors.textSecondary} mt-0.5`}>
                  Consolidation multi-établissements des taux de vaccination PEV, dossiers médicaux numérisés, ruptures de pharmacie et liaisons CSI.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {statsGlobalesReseau.totalEcoles} Établissements Monitorés
                </span>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  {statsGlobalesReseau.totalEleves} Élèves Totaux
                </span>
              </div>
            </div>

            {/* Cartes KPI Récapitulatives */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className={`p-3 rounded-xl bg-white border ${theme.colors.border} shadow-xs`}>
                <span className={`${theme.colors.textMuted} font-semibold block`}>Couverture Vaccinale Moyenne :</span>
                <span className="text-xl font-black text-emerald-700 mt-0.5 block">{statsGlobalesReseau.moyenneVaccinale}%</span>
                <span className={`text-[10px] ${theme.colors.textMuted}`}>Objectif National ≥ 90%</span>
              </div>

              <div className={`p-3 rounded-xl bg-white border ${theme.colors.border} shadow-xs`}>
                <span className={`${theme.colors.textMuted} font-semibold block`}>Fiches Médicales Numérisées :</span>
                <span className={`text-xl font-black ${theme.colors.textPrimary} mt-0.5 block`}>{statsGlobalesReseau.totalDossiers} dossiers</span>
                <span className={`text-[10px] ${theme.colors.textMuted}`}>Avec traçabilité groupe/allergies</span>
              </div>

              <div className={`p-3 rounded-xl bg-white border ${theme.colors.border} shadow-xs`}>
                <span className={`${theme.colors.textMuted} font-semibold block`}>Alertes Ruptures Pharmacie :</span>
                <span className={`text-xl font-black mt-0.5 block ${statsGlobalesReseau.totalAlertesPharmacie > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                  {statsGlobalesReseau.totalAlertesPharmacie} produit(s)
                </span>
                <span className={`text-[10px] ${theme.colors.textMuted}`}>Sur l'ensemble du réseau</span>
              </div>

              <div className={`p-3 rounded-xl bg-white border ${theme.colors.border} shadow-xs`}>
                <span className={`${theme.colors.textMuted} font-semibold block`}>Établissements 100% Conformes :</span>
                <span className="text-xl font-black text-blue-700 mt-0.5 block">{statsGlobalesReseau.ecolesConformes} / {statsGlobalesReseau.totalEcoles}</span>
                <span className={`text-[10px] ${theme.colors.textMuted}`}>Norme MSP / MEN validée</span>
              </div>
            </div>
          </div>

          {/* Barre de Recherche et Filtres pour le Tableau Récapitulatif */}
          <div 
            className="p-4 rounded-2xl border bg-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex-1 min-w-[220px]">
                <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${theme.colors.textMuted}`} />
                <input
                  type="text"
                  value={recapSearchQuery}
                  onChange={(e) => setRecapSearchQuery(e.target.value)}
                  placeholder="Rechercher par nom d'établissement, code UEI, commune..."
                  className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <select
                value={recapFilterRegion}
                onChange={(e) => setRecapFilterRegion(e.target.value)}
                className={`px-3 py-1.5 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
              >
                <option value="TOUTES">Toutes les régions</option>
                <option value="Niamey">Niamey</option>
                <option value="Maradi">Maradi</option>
                <option value="Zinder">Zinder</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Dosso">Dosso</option>
                <option value="Diffa">Diffa</option>
                <option value="Agadez">Agadez</option>
              </select>

              <select
                value={recapFilterStatut}
                onChange={(e: any) => setRecapFilterStatut(e.target.value)}
                className={`px-3 py-1.5 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
              >
                <option value="TOUS">Tous les statuts sanitaires</option>
                <option value="ALERTES_VACCINS">⚠️ Retards vaccinaux</option>
                <option value="ALERTES_PHARMACIE">⚠️ Alertes pharmacie</option>
                <option value="CONFORME">✅ 100% Conformes</option>
              </select>
            </div>

            <span className={`text-xs font-semibold ${theme.colors.textMuted} whitespace-nowrap`}>
              {filteredRecap.length} établissement(s) affiché(s)
            </span>
          </div>

          {/* Tableau Récapitulatif Comparatif */}
          <div 
            className="rounded-2xl border bg-white shadow-xs overflow-hidden"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className={`border-b ${theme.colors.bgCardAlt} ${theme.colors.textSecondary} font-bold`}>
                    <th className="py-3.5 px-4">Établissement & UEI</th>
                    <th className="py-3.5 px-3">Région & Commune</th>
                    <th className="py-3.5 px-3">Effectif & Dossiers</th>
                    <th className="py-3.5 px-3">Couverture Vaccinale PEV</th>
                    <th className="py-3.5 px-3">Retards Vaccinaux</th>
                    <th className="py-3.5 px-3">Pharmacie d'Urgence</th>
                    <th className="py-3.5 px-3">CSI Référent & Liaison</th>
                    <th className="py-3.5 px-3">Statut Sanitaire</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/10">
                  {filteredRecap.map(item => {
                    const isSelected = item.etablissement.id === etablissementId;

                    return (
                      <tr 
                        key={item.etablissement.id} 
                        className={`transition-colors hover:${theme.colors.bgCardAlt} ${isSelected ? 'bg-amber-50/40' : ''}`}
                      >
                        {/* 1. Établissement */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-start gap-2">
                            <Building2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <div>
                              <strong className={`${theme.colors.textPrimary} block font-bold text-sm`}>
                                {item.etablissement.nom}
                              </strong>
                              <span className={`font-mono text-[10px] ${theme.colors.textMuted}`}>
                                {item.etablissement.codeUEI} • {item.etablissement.typeEtablissement}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* 2. Région / Commune */}
                        <td className="py-3.5 px-3">
                          <span className={`font-bold ${theme.colors.textPrimary} block`}>{item.etablissement.localisation.region}</span>
                          <span className={`text-[11px] ${theme.colors.textMuted}`}>{item.etablissement.localisation.commune}</span>
                        </td>

                        {/* 3. Effectifs & Dossiers */}
                        <td className="py-3.5 px-3">
                          <strong className={`${theme.colors.textPrimary} block font-bold`}>{item.effectifTotal} élèves</strong>
                          <span className={`text-[11px] ${theme.colors.textMuted}`}>
                            {item.dossiersCrees} fiches complètes ({item.effectifTotal > 0 ? Math.round((item.dossiersCrees / item.effectifTotal) * 100) : 100}%)
                          </span>
                        </td>

                        {/* 4. Couverture Vaccinale */}
                        <td className="py-3.5 px-3 min-w-[130px]">
                          <div className="flex items-center justify-between font-black text-xs">
                            <span className={item.tauxVaccination >= 90 ? 'text-emerald-700' : item.tauxVaccination >= 80 ? 'text-amber-700' : 'text-rose-700'}>
                              {item.tauxVaccination}%
                            </span>
                            <span className={`text-[10px] ${theme.colors.textMuted}`}>PEV</span>
                          </div>
                          <div className={`w-full h-1.5 bg-amber-900/10 rounded-full mt-1 overflow-hidden`}>
                            <div 
                              className={`h-full rounded-full transition-all ${
                                item.tauxVaccination >= 90 ? 'bg-emerald-600' : item.tauxVaccination >= 80 ? 'bg-amber-500' : 'bg-rose-600'
                              }`}
                              style={{ width: `${item.tauxVaccination}%` }}
                            />
                          </div>
                        </td>

                        {/* 5. Retards Vaccinaux */}
                        <td className="py-3.5 px-3">
                          {item.retardsCritiques > 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200 inline-flex items-center gap-1">
                              <AlertCircle className="w-3 h-3 text-rose-600" />
                              {item.retardsCritiques} retard(s)
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-bold text-xs inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              À jour
                            </span>
                          )}
                        </td>

                        {/* 6. Pharmacie d'Urgence */}
                        <td className="py-3.5 px-3">
                          <span className={`font-semibold ${theme.colors.textPrimary} block`}>{item.articlesPharmacie} articles</span>
                          {item.alertesPharmacie > 0 ? (
                            <span className="text-[10px] font-bold text-rose-700 block">
                              ⚠️ {item.alertesPharmacie} rupture(s) de stock
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-emerald-700 block">
                              ✅ Stock optimal
                            </span>
                          )}
                        </td>

                        {/* 7. CSI & Distance */}
                        <td className="py-3.5 px-3">
                          <span className={`font-bold ${theme.colors.textPrimary} block`}>{item.csiNom}</span>
                          <span className={`text-[11px] ${theme.colors.textMuted}`}>
                            Dist. {item.csiDistance} km • 📞 {item.csiAmbulance}
                          </span>
                        </td>

                        {/* 8. Statut Sanitaire */}
                        <td className="py-3.5 px-3">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                            item.statutSanitaire === 'CONFORME' 
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                              : item.statutSanitaire === 'VIGILANCE' 
                              ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                              : 'bg-rose-100 text-rose-800 border border-rose-200'
                          }`}>
                            {item.statutSanitaire === 'CONFORME' ? '✅ Homologué' : item.statutSanitaire === 'VIGILANCE' ? '⏳ Vigilance' : '⚠️ Risque'}
                          </span>
                        </td>

                        {/* 9. Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => {
                              if (onSelectEtablissement) {
                                onSelectEtablissement(item.etablissement.id);
                              }
                              setSanteTab('DOSSIERS_MEDICAUX');
                              onShowToast(`Établissement "${item.etablissement.nom}" sélectionné pour la gestion de santé scolaire.`);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 ml-auto"
                            style={{
                              backgroundColor: isSelected ? theme.colors.accentPrimary : '#F3F4F6',
                              color: isSelected ? '#FFFFFF' : '#374151'
                            }}
                          >
                            <span>Gérer Santé</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SOUS-ONGLET 2: FICHES MÉDICALES ET HISTORIQUE DES ÉLÈVES                  */}
      {/* ========================================================================= */}
      {santeTab === 'DOSSIERS_MEDICAUX' && (
        <div className="space-y-4">
          {/* Barre d'Action et Recherche Élève */}
          <div 
            className="p-4 rounded-2xl border bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${theme.colors.textMuted}`} />
                <input
                  type="text"
                  value={searchEleveQuery}
                  onChange={(e) => setSearchEleveQuery(e.target.value)}
                  placeholder="Rechercher par nom, INE, groupe sanguin..."
                  className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <select
                value={filterClasse}
                onChange={(e) => setFilterClasse(e.target.value)}
                className={`px-3 py-1.5 text-xs rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
              >
                <option value="TOUTES">Toutes les classes</option>
                {listeClasses.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-xs ${theme.colors.textMuted} font-semibold whitespace-nowrap`}>
                {filteredEleves.length} fiche(s) médicale(s)
              </span>

              <button
                onClick={handleOpenCreateEleve}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white shadow-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                + Nouvelle Fiche Médicale Élève
              </button>
            </div>
          </div>

          {/* Grille des Fiches Médicales Individuelles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEleves.map(el => (
              <div 
                key={el.id}
                className="p-5 rounded-2xl border bg-white shadow-xs space-y-3.5 text-xs"
                style={{ borderColor: theme.colors.borderColorHex }}
              >
                <div className="flex items-start justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-mono text-[10px] font-bold ${theme.colors.textMuted} ${theme.colors.bgCardAlt} px-2 py-0.5 rounded`}>
                        {el.ine}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                        {el.classeNom}
                      </span>
                    </div>
                    <h3 className={`font-black text-base ${theme.colors.textPrimary} mt-1`}>
                      {el.prenom} {el.nom}
                    </h3>
                    <span className={`text-[11px] ${theme.colors.textMuted}`}>
                      Né(e) le {el.dateNaissance} ({el.genre === 'F' ? 'Fille' : 'Garçon'})
                    </span>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-rose-100 text-rose-800 border border-rose-200 block w-fit ml-auto">
                      Groupe: {el.groupeSanguin}
                    </span>
                    <span className={`text-[11px] font-bold ${theme.colors.textSecondary} block`}>
                      Électrophorèse: <strong>{el.electrophorese}</strong>
                    </span>
                  </div>
                </div>

                {/* Profil Médical & Antécédents */}
                <div className={`grid grid-cols-2 gap-2 text-[11px] ${theme.colors.bgCardAlt} p-3 rounded-xl border ${theme.colors.border}`}>
                  <div>
                    <span className={`${theme.colors.textMuted} block font-semibold`}>Allergies documentées:</span>
                    <strong className={el.allergies && el.allergies.length > 0 ? 'text-rose-700 font-bold' : `${theme.colors.textSecondary} font-semibold`}>
                      {el.allergies && el.allergies.length > 0 ? el.allergies.join(', ') : 'Aucune allergie connue'}
                    </strong>
                  </div>
                  <div>
                    <span className={`${theme.colors.textMuted} block font-semibold`}>Pathologies / Asthme:</span>
                    <strong className={el.pathologiesChroniques && el.pathologiesChroniques.length > 0 ? 'text-amber-800 font-bold' : `${theme.colors.textSecondary} font-semibold`}>
                      {el.pathologiesChroniques && el.pathologiesChroniques.length > 0 ? el.pathologiesChroniques.join(', ') : 'Néant (RAS)'}
                    </strong>
                  </div>
                  <div>
                    <span className={`${theme.colors.textMuted} block font-semibold`}>Acuité Visuelle:</span>
                    <strong>{el.acuiteVisuelle}</strong>
                  </div>
                  <div>
                    <span className={`${theme.colors.textMuted} block font-semibold`}>Aptitude Sportive EPS:</span>
                    <strong className={el.aptitudeSport === 'APTE' ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                      {el.aptitudeSport}
                    </strong>
                  </div>
                  {el.personneAContacterNom && (
                    <div className={`col-span-2 pt-1 border-t ${theme.colors.border} ${theme.colors.textSecondary}`}>
                      <span>Urgence Parent: <strong>{el.personneAContacterNom}</strong> (Tél: {el.personneAContacterTel})</span>
                    </div>
                  )}
                </div>

                {/* Historique des Passages à l'Infirmerie */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`font-bold ${theme.colors.textSecondary} flex items-center gap-1`}>
                      <Clock className={`w-3.5 h-3.5 ${theme.colors.textMuted}`} />
                      Historique Infirmerie ({el.consultations.length} passages):
                    </span>
                    <button
                      onClick={() => setSelectedEleveForConsultation(el)}
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      + Nouveau passage
                    </button>
                  </div>

                  {el.consultations.length === 0 ? (
                    <span className={`text-[11px] ${theme.colors.textMuted} italic block ${theme.colors.bgCardAlt} p-2 rounded border ${theme.colors.border}`}>
                      Aucun incident ou consultation de santé cette année scolaire.
                    </span>
                  ) : (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {el.consultations.map(c => (
                        <div key={c.id} className={`p-2 rounded-lg ${theme.colors.bgCardAlt} border ${theme.colors.border} text-[11px]`}>
                          <div className={`flex items-center justify-between font-bold ${theme.colors.textPrimary}`}>
                            <span>{c.date} à {c.heure}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                              {c.decision}
                            </span>
                          </div>
                          <p className={`${theme.colors.textSecondary} mt-0.5`}><strong>Motif:</strong> {c.motif}</p>
                          <p className={`${theme.colors.textMuted}`}><strong>Soins:</strong> {c.soinsAdministres} (Med: {c.medicamentsDonnes})</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Boutons d'Action Fiche Élève */}
                <div className="pt-2 border-t flex flex-wrap items-center justify-end gap-2" style={{ borderColor: theme.colors.borderColorHex }}>
                  <button
                    onClick={() => handleOpenEditEleve(el)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt} cursor-pointer flex items-center gap-1`}
                  >
                    <Edit3 className={`w-3 h-3 ${theme.colors.textMuted}`} />
                    Modifier Fiche
                  </button>

                  <button
                    onClick={() => setSelectedEleveForVaccin(el)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt} flex items-center gap-1`}
                    style={{ borderColor: theme.colors.borderColorHex }}
                  >
                    <Syringe className="w-3 h-3 text-emerald-600" />
                    Mettre à Jour Vaccins
                  </button>

                  <button
                    onClick={() => setSelectedEleveForConsultation(el)}
                    className="px-3 py-1 rounded-lg text-xs font-bold text-white shadow-xs cursor-pointer flex items-center gap-1"
                    style={{ backgroundColor: theme.colors.accentPrimary }}
                  >
                    <PlusCircle className="w-3 h-3" />
                    + Soin Infirmerie
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SOUS-ONGLET 3: VACCINATIONS OBLIGATOIRES SELON LE CALENDRIER PEV          */}
      {/* ========================================================================= */}
      {santeTab === 'VACCINATIONS_PEV' && (
        <div className="space-y-6">
          {/* Campagnes Scolaires Nationales */}
          <div 
            className="p-5 rounded-2xl border bg-white shadow-xs space-y-3"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                <h3 className={`font-bold text-sm ${theme.colors.textPrimary}`}>
                  Campagnes Scolaires de Vaccination Programmées (Ministère de la Santé & OMS)
                </h3>
              </div>
              <span className={`text-xs font-bold ${theme.colors.textMuted}`}>Calendrier Républicain 2025-2026</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {campagnesVaccination.map(camp => (
                <div 
                  key={camp.id}
                  className={`p-3.5 rounded-xl border ${theme.colors.bgCardAlt} space-y-1.5 text-xs`}
                  style={{ borderColor: theme.colors.borderColorHex }}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${theme.colors.textPrimary}`}>{camp.nomCampagne}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      camp.statut === 'TERMINEE' ? 'bg-emerald-100 text-emerald-800' :
                      camp.statut === 'EN_COURS' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {camp.statut}
                    </span>
                  </div>
                  <div className={`${theme.colors.textSecondary}`}>Cible : <strong>{camp.cible}</strong></div>
                  <div className={`${theme.colors.textMuted} text-[11px]`}>Période : {camp.dateDebut} au {camp.dateFin}</div>
                  <div className={`text-[10px] ${theme.colors.textMuted}`}>Partenaire : {camp.partenaireAppui}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Matrice des Vaccins Obligatoires */}
          <div 
            className="rounded-2xl border bg-white shadow-xs overflow-hidden"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2" style={{ borderColor: theme.colors.borderColorHex }}>
              <div>
                <h3 className={`font-bold text-sm ${theme.colors.textPrimary} flex items-center gap-2`}>
                  <Syringe className="w-4 h-4 text-emerald-600" />
                  Matrice Individuelle des Vaccins Obligatoires selon le PEV ({elevesMedical.length} élèves)
                </h3>
                <span className={`text-xs ${theme.colors.textMuted}`}>
                  Légende : ✅ Administré | ⏳ Rappel à faire | ⚠️ Retard critique | ⚪ Exemption
                </span>
              </div>

              <button
                onClick={() => {
                  if (elevesMedical.length > 0) setSelectedEleveForVaccin(elevesMedical[0]);
                }}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white shadow-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Saisir un Vaccin
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className={`border-b ${theme.colors.bgCardAlt} ${theme.colors.textSecondary} font-bold`}>
                    <th className="py-3 px-4">Élève & INE</th>
                    <th className="py-3 px-3">BCG</th>
                    <th className="py-3 px-3">Pentavalent (3 doses)</th>
                    <th className="py-3 px-3">Polio (4 doses)</th>
                    <th className="py-3 px-3">Rougeole-Rubéole</th>
                    <th className="py-3 px-3">Fièvre Jaune</th>
                    <th className="py-3 px-3">Méningite A</th>
                    <th className="py-3 px-3">Rappel Tétanos (VAT)</th>
                    <th className="py-3 px-3">HPV (Filles)</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/10">
                  {elevesMedical.map(el => {
                    const getVaccinStatus = (nom: string) => {
                      const v = el.vaccinations.find(vac => vac.nomVaccin.toLowerCase().includes(nom.toLowerCase()));
                      if (!v) return <span className={`${theme.colors.textMuted}`}>Non renseigné</span>;
                      if (v.statut === 'ADMINISTRE') return <span className="text-emerald-700 font-bold">✅ Fait</span>;
                      if (v.statut === 'RETARD_CRITIQUE') return <span className="text-rose-700 font-bold">⚠️ Retard</span>;
                      if (v.statut === 'EXEMPTE') return <span className={`${theme.colors.textMuted} font-semibold`}>Exempté</span>;
                      return <span className="text-amber-700 font-bold">⏳ À faire</span>;
                    };

                    return (
                      <tr key={el.id} className={`hover:${theme.colors.bgCardAlt} transition-colors`}>
                        <td className="py-3 px-4">
                          <strong className={`${theme.colors.textPrimary} block font-bold`}>{el.prenom} {el.nom}</strong>
                          <span className={`text-[10px] ${theme.colors.textMuted} font-mono`}>{el.classeNom} • {el.ine}</span>
                        </td>
                        <td className="py-3 px-3">{getVaccinStatus('BCG')}</td>
                        <td className="py-3 px-3">{getVaccinStatus('Penta')}</td>
                        <td className="py-3 px-3">{getVaccinStatus('Polio')}</td>
                        <td className="py-3 px-3">{getVaccinStatus('Rougeole')}</td>
                        <td className="py-3 px-3">{getVaccinStatus('Fièvre')}</td>
                        <td className="py-3 px-3">{getVaccinStatus('Méningite')}</td>
                        <td className="py-3 px-3">{getVaccinStatus('Tétanos')}</td>
                        <td className="py-3 px-3">{getVaccinStatus('HPV')}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedEleveForVaccin(el)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${theme.colors.border} transition-colors cursor-pointer ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt}`}
                          >
                            Éditer
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SOUS-ONGLET 4: PHARMACIE D'URGENCE DE L'ÉTABLISSEMENT                      */}
      {/* ========================================================================= */}
      {santeTab === 'PHARMACIE_URGENCE' && (
        <div className="space-y-6">
          {/* Header Pharmacie & Filtres */}
          <div 
            className="p-4 rounded-2xl border bg-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div>
              <h3 className={`font-bold text-sm ${theme.colors.textPrimary} flex items-center gap-2`}>
                <Activity className="w-4 h-4 text-emerald-600" />
                Armoire à Pharmacie, Trousse de Secours & Dispositifs Médicaux
              </h3>
              <p className={`text-xs ${theme.colors.textMuted}`}>
                Inventaire certifié sous le contrôle conjoint de la Direction de l'Établissement et du CSI référent de {santeInfo.centreSanteNom}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterPharmacieCat}
                onChange={(e) => setFilterPharmacieCat(e.target.value)}
                className={`px-3 py-1.5 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
              >
                <option value="TOUS">Toutes catégories</option>
                <option value="ANALGESIQUE">Analgésiques / Antipyrétiques</option>
                <option value="ANTISEPTIQUE">Antiseptiques</option>
                <option value="PANSEMENT">Pansements & Bandes</option>
                <option value="PALUDISME_TDR">Paludisme (TDR & CTA)</option>
                <option value="DIARRHEE_SRO">Diarrhée / SRO</option>
                <option value="INSTRUMENTAL">Instrumental</option>
              </select>

              <button
                onClick={() => setOnlyPharmacieAlerts(!onlyPharmacieAlerts)}
                className={`px-3 py-1.5 rounded-xl font-bold border transition-colors cursor-pointer ${
                  onlyPharmacieAlerts 
                    ? 'bg-rose-100 text-rose-800 border-rose-300' 
                    : '${theme.colors.bgCardAlt} ${theme.colors.textSecondary} ${theme.colors.border} hover:${theme.colors.bgCardAlt}'
                }`}
              >
                {onlyPharmacieAlerts ? '⚠️ Alertes seules' : 'Toutes alertes'}
              </button>

              <button
                onClick={() => setShowAddMedocModal(true)}
                className="px-3.5 py-1.5 rounded-xl font-bold text-white shadow-xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                + Ajouter Produit
              </button>
            </div>
          </div>

          {/* Grille des Produits en Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {filteredPharmacie.map(med => {
              const isLow = med.quantiteStock <= med.seuilAlerteMin;
              const perDate = new Date(med.datePeremption);
              const isPerimeProche = (perDate.getTime() - Date.now()) / (1000 * 3600 * 24) <= 90;

              return (
                <div 
                  key={med.id}
                  className="p-4 rounded-xl border bg-white shadow-xs space-y-2.5 text-xs relative"
                  style={{ borderColor: isLow ? '#EF4444' : isPerimeProche ? '#F59E0B' : theme.colors.border }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className={`text-[10px] font-bold ${theme.colors.textMuted} uppercase tracking-wider block`}>
                        {med.categorie}
                      </span>
                      <h4 className={`font-black text-sm ${theme.colors.textPrimary}`}>{med.designation}</h4>
                      <span className={`text-[11px] ${theme.colors.textMuted} block`}>{med.forme}</span>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      isLow ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {isLow ? '⚠️ Seuil Critique' : '✅ Stock Optimal'}
                    </span>
                  </div>

                  <div className={`pt-2 border-t flex items-baseline justify-between ${theme.colors.borderLight || theme.colors.border}`}>
                    <span className={`${theme.colors.textMuted} font-semibold`}>Stock disponible :</span>
                    <strong className={`text-lg font-black ${theme.colors.textPrimary}`}>
                      {med.quantiteStock} {med.unite}
                    </strong>
                  </div>

                  <div className={`flex items-center justify-between text-[11px] ${theme.colors.textMuted}`}>
                    <span>Seuil alerte : {med.seuilAlerteMin} {med.unite}</span>
                    <span className={`font-semibold ${isPerimeProche ? 'text-rose-700 font-bold' : ''}`}>
                      Péremption : {med.datePeremption}
                    </span>
                  </div>

                  {isPerimeProche && (
                    <div className="text-[10px] font-bold px-2 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200">
                      ⏳ Péremption imminente (&lt; 90 jours) : renouvellement CSI requis.
                    </div>
                  )}

                  <div className={`flex items-center justify-between pt-2 border-t ${theme.colors.borderLight || theme.colors.border}`}>
                    <span className={`text-[10px] ${theme.colors.textMuted} font-mono`}>Lot: {med.lotNumero}</span>
                    <button
                      onClick={() => {
                        setAdjustingMedocItem(med);
                        setAdjustQty(5);
                        setAdjustType('ENTREE');
                        setAdjustMotif('Dotation CSI');
                      }}
                      className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Ajuster Stock / Entrée
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: CRÉATION / MODIFICATION FICHE MÉDICALE ÉLÈVE                     */}
      {/* ========================================================================= */}
      {showAddEleveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-2xl rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  {editingEleveMedical ? 'Modifier la Fiche Médicale de l’Élève' : 'Créer une Nouvelle Fiche Médicale Scolaire'}
                </h3>
                <span className={`${theme.colors.textMuted}`}>
                  Établissement : <strong>{etablissementNom}</strong>
                </span>
              </div>
              <button 
                onClick={() => { setShowAddEleveModal(false); setEditingEleveMedical(null); }}
                className={`p-1.5 rounded-lg hover:${theme.colors.bgCardAlt} ${theme.colors.textMuted}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEleveMedical} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Nom de famille (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Abdoulaye"
                    value={newEleveForm.nom}
                    onChange={(e) => setNewEleveForm({ ...newEleveForm, nom: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Prénom (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Fatima"
                    value={newEleveForm.prenom}
                    onChange={(e) => setNewEleveForm({ ...newEleveForm, prenom: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Genre (*)</label>
                  <select
                    value={newEleveForm.genre}
                    onChange={(e: any) => setNewEleveForm({ ...newEleveForm, genre: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  >
                    <option value="M">Garçon (M)</option>
                    <option value="F">Fille (F)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Classe (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: CM2 Section A"
                    value={newEleveForm.classeNom}
                    onChange={(e) => setNewEleveForm({ ...newEleveForm, classeNom: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Identifiant INE (*)</label>
                  <input
                    type="text"
                    required
                    value={newEleveForm.ine}
                    onChange={(e) => setNewEleveForm({ ...newEleveForm, ine: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} font-mono focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Date de Naissance (*)</label>
                  <input
                    type="date"
                    required
                    value={newEleveForm.dateNaissance}
                    onChange={(e) => setNewEleveForm({ ...newEleveForm, dateNaissance: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-amber-50/50 border border-amber-200">
                <div>
                  <label className={`block ${theme.colors.textPrimary} font-bold mb-1`}>Groupe Sanguin (*)</label>
                  <select
                    value={newEleveForm.groupeSanguin}
                    onChange={(e) => setNewEleveForm({ ...newEleveForm, groupeSanguin: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} font-bold focus:outline-none`}
                  >
                    <option value="O+">O+ (Rhésus Positif)</option>
                    <option value="O-">O- (Donneur Universel)</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+ (Receveur Universel)</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>

                <div>
                  <label className={`block ${theme.colors.textPrimary} font-bold mb-1`}>Électrophorèse Hb / Drépanocytose (*)</label>
                  <select
                    value={newEleveForm.electrophorese}
                    onChange={(e: any) => setNewEleveForm({ ...newEleveForm, electrophorese: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} font-bold focus:outline-none`}
                  >
                    <option value="AA">AA (Normal)</option>
                    <option value="AS">AS (Trait drépanocytaire hétérozygote)</option>
                    <option value="SS">SS (Drépanocytose majeure homozygote)</option>
                    <option value="AC">AC (Hétérozygote C)</option>
                    <option value="SC">SC (Hétérozygote composite)</option>
                    <option value="NON_TESTE">Non encore testé</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Allergies documentées (séparées par une virgule)</label>
                <input
                  type="text"
                  placeholder="Ex: Pénicilline, Sulfamides, Poussière Harmattan, Arachides..."
                  value={newEleveForm.allergiesText}
                  onChange={(e) => setNewEleveForm({ ...newEleveForm, allergiesText: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Pathologies Chroniques / Asthme</label>
                <input
                  type="text"
                  placeholder="Ex: Asthme d’effort léger, Diabète de type 1, Épilepsie..."
                  value={newEleveForm.pathologiesText}
                  onChange={(e) => setNewEleveForm({ ...newEleveForm, pathologiesText: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Acuité Visuelle</label>
                  <select
                    value={newEleveForm.acuiteVisuelle}
                    onChange={(e: any) => setNewEleveForm({ ...newEleveForm, acuiteVisuelle: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  >
                    <option value="NORMALE">Normale (10/10)</option>
                    <option value="DEFICIT_MODERE">Déficit visuel modéré</option>
                    <option value="LUNETTES_REQUISES">Port de lunettes correctrices obligatoire</option>
                    <option value="NON_TESTEE">Non testée</option>
                  </select>
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Aptitude Sportive EPS</label>
                  <select
                    value={newEleveForm.aptitudeSport}
                    onChange={(e: any) => setNewEleveForm({ ...newEleveForm, aptitudeSport: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  >
                    <option value="APTE">Apte à toutes épreuves EPS</option>
                    <option value="DISPENSE_TEMPORAIRE">Dispense temporaire (certificat médical)</option>
                    <option value="DISPENSE_ANNUELLE">Dispense annuelle complète</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Contact Parent / Tuteur en cas d'urgence</label>
                  <input
                    type="text"
                    placeholder="Nom du parent ou tuteur"
                    value={newEleveForm.personneAContacterNom}
                    onChange={(e) => setNewEleveForm({ ...newEleveForm, personneAContacterNom: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Téléphone d'urgence 24/7</label>
                  <input
                    type="text"
                    placeholder="+227 9X XX XX XX"
                    value={newEleveForm.personneAContacterTel}
                    onChange={(e) => setNewEleveForm({ ...newEleveForm, personneAContacterTel: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => { setShowAddEleveModal(false); setEditingEleveMedical(null); }}
                  className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt} cursor-pointer`}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  {editingEleveMedical ? 'Enregistrer Modifications' : 'Créer le Dossier Médical'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: ÉDITION VACCINATION ÉLÈVE                                        */}
      {/* ========================================================================= */}
      {selectedEleveForVaccin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className={`font-bold text-sm ${theme.colors.textPrimary}`}>
                Mise à Jour Vaccinale - {selectedEleveForVaccin.prenom} {selectedEleveForVaccin.nom}
              </h3>
              <button 
                onClick={() => setSelectedEleveForVaccin(null)}
                className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} ${theme.colors.textMuted}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVaccination} className="space-y-3">
              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Vaccin du calendrier PEV (*)</label>
                <select
                  value={vaccinForm.nomVaccin}
                  onChange={(e) => setVaccinForm({ ...vaccinForm, nomVaccin: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                >
                  <option value="BCG (Tuberculose)">BCG (Tuberculose)</option>
                  <option value="Pentavalent (DTC-HepB-Hib)">Pentavalent (DTC-HepB-Hib)</option>
                  <option value="Poliomyélite (VPO/VPI)">Poliomyélite (VPO/VPI)</option>
                  <option value="Rougeole - Rubéole (RR)">Rougeole - Rubéole (RR)</option>
                  <option value="Fièvre Jaune (VAA)">Fièvre Jaune (VAA)</option>
                  <option value="Méningite A (MenAfriVac)">Méningite A (MenAfriVac)</option>
                  <option value="Tétanos (Rappel VAT)">Tétanos (Rappel VAT scolaire)</option>
                  <option value="Papillomavirus Humain (HPV)">Papillomavirus Humain (HPV)</option>
                  <option value="Vitamine A & Déparasitage">Vitamine A & Déparasitage</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Dose (*)</label>
                  <input
                    type="text"
                    required
                    value={vaccinForm.dose}
                    onChange={(e) => setVaccinForm({ ...vaccinForm, dose: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Statut (*)</label>
                  <select
                    value={vaccinForm.statut}
                    onChange={(e: any) => setVaccinForm({ ...vaccinForm, statut: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  >
                    <option value="ADMINISTRE">✅ Administré / À jour</option>
                    <option value="A_FAIRE">⏳ À administrer prochainement</option>
                    <option value="RETARD_CRITIQUE">⚠️ En retard critique</option>
                    <option value="EXEMPTE">⚪ Exemption médicale certifiée</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Date d'injection</label>
                  <input
                    type="date"
                    value={vaccinForm.dateAdministration}
                    onChange={(e) => setVaccinForm({ ...vaccinForm, dateAdministration: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Centre vaccinateur</label>
                  <input
                    type="text"
                    value={vaccinForm.centreVaccinateur}
                    onChange={(e) => setVaccinForm({ ...vaccinForm, centreVaccinateur: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>N° de Lot vaccinal</label>
                  <input
                    type="text"
                    value={vaccinForm.lotNumero || ''}
                    placeholder="Ex: LOT-PEV-2025"
                    onChange={(e) => setVaccinForm({ ...vaccinForm, lotNumero: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Date prochain rappel</label>
                  <input
                    type="date"
                    value={vaccinForm.prochainRappelDate || ''}
                    onChange={(e) => setVaccinForm({ ...vaccinForm, prochainRappelDate: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setSelectedEleveForVaccin(null)}
                  className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt}`}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Valider Carnet Vaccinal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: NOUVELLE CONSULTATION MÉDICALE ÉLÈVE                              */}
      {/* ========================================================================= */}
      {selectedEleveForConsultation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Enregistrer un Passage à l'Infirmerie / Soin
                </h3>
                <span className={`${theme.colors.textMuted}`}>
                  Élève : <strong>{selectedEleveForConsultation.prenom} {selectedEleveForConsultation.nom}</strong> ({selectedEleveForConsultation.classeNom} - Grp: {selectedEleveForConsultation.groupeSanguin})
                </span>
              </div>
              <button 
                onClick={() => setSelectedEleveForConsultation(null)}
                className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} ${theme.colors.textMuted}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveConsultation} className="space-y-3">
              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Motif de consultation (*)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Écorchure, fièvre subite, crise d'asthme, céphalées..."
                  value={consultForm.motif}
                  onChange={(e) => setConsultForm({ ...consultForm, motif: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Symptômes constatés</label>
                <textarea
                  rows={2}
                  placeholder="Température, pâleur, saignement, douleur..."
                  value={consultForm.symptomes}
                  onChange={(e) => setConsultForm({ ...consultForm, symptomes: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Soins administrés (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="Désinfection, pansement, repos..."
                    value={consultForm.soinsAdministres}
                    onChange={(e) => setConsultForm({ ...consultForm, soinsAdministres: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Médicaments donnés</label>
                  <input
                    type="text"
                    placeholder="Paracétamol 500mg, SRO..."
                    value={consultForm.medicamentsDonnes}
                    onChange={(e) => setConsultForm({ ...consultForm, medicamentsDonnes: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Décision d'orientation (*)</label>
                  <select
                    value={consultForm.decision}
                    onChange={(e: any) => setConsultForm({ ...consultForm, decision: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  >
                    <option value="RETOUR_CLASSE">Retour en classe immédiat</option>
                    <option value="REPOS_INFIRMERIE">Mise au repos à l'infirmerie</option>
                    <option value="EVACUATION_CSI">Évacuation d'urgence vers CSI</option>
                  </select>
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Soignant référent</label>
                  <input
                    type="text"
                    value={consultForm.soignantNom}
                    onChange={(e) => setConsultForm({ ...consultForm, soignantNom: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setSelectedEleveForConsultation(null)}
                  className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt}`}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Enregistrer la Consultation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: AJOUTER MÉDICAMENT / PRODUIT PHARMACIE                           */}
      {/* ========================================================================= */}
      {showAddMedocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className={`font-bold text-sm ${theme.colors.textPrimary}`}>
                Ajouter un Produit à la Pharmacie d'Urgence
              </h3>
              <button 
                onClick={() => setShowAddMedocModal(false)}
                className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} ${theme.colors.textMuted}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMedoc} className="space-y-3">
              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Désignation du Médicament (*)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Paracétamol, Bétadine, SRO..."
                  value={medocForm.designation}
                  onChange={(e) => setMedocForm({ ...medocForm, designation: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Catégorie</label>
                  <select
                    value={medocForm.categorie}
                    onChange={(e: any) => setMedocForm({ ...medocForm, categorie: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  >
                    <option value="ANALGESIQUE">Analgésique / Antipyrétique</option>
                    <option value="ANTISEPTIQUE">Antiseptique / Désinfectant</option>
                    <option value="PANSEMENT">Pansement & Bandes</option>
                    <option value="PALUDISME_TDR">Paludisme (TDR & CTA)</option>
                    <option value="DIARRHEE_SRO">Diarrhée / SRO</option>
                    <option value="INSTRUMENTAL">Instrumental & Dispositifs</option>
                  </select>
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Forme galénique</label>
                  <input
                    type="text"
                    placeholder="Flacon, Boîte, Rouleau..."
                    value={medocForm.forme}
                    onChange={(e) => setMedocForm({ ...medocForm, forme: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Quantité reçue (*)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={medocForm.quantiteStock}
                    onChange={(e) => setMedocForm({ ...medocForm, quantiteStock: parseInt(e.target.value) || 0 })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Seuil Alerte Min</label>
                  <input
                    type="number"
                    min={1}
                    value={medocForm.seuilAlerteMin}
                    onChange={(e) => setMedocForm({ ...medocForm, seuilAlerteMin: parseInt(e.target.value) || 0 })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Date de péremption (*)</label>
                  <input
                    type="date"
                    required
                    value={medocForm.datePeremption}
                    onChange={(e) => setMedocForm({ ...medocForm, datePeremption: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>N° de Lot</label>
                  <input
                    type="text"
                    value={medocForm.lotNumero}
                    onChange={(e) => setMedocForm({ ...medocForm, lotNumero: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddMedocModal(false)}
                  className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt}`}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Enregistrer en Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5: AJUSTEMENT DE STOCK MÉDICAMENT                                    */}
      {/* ========================================================================= */}
      {adjustingMedocItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className={`font-bold text-sm ${theme.colors.textPrimary}`}>
                  Mouvement de Stock : {adjustingMedocItem.designation}
                </h3>
                <span className={`${theme.colors.textMuted}`}>
                  Stock actuel : <strong>{adjustingMedocItem.quantiteStock} {adjustingMedocItem.unite}</strong>
                </span>
              </div>
              <button 
                onClick={() => setAdjustingMedocItem(null)}
                className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} ${theme.colors.textMuted}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Type de mouvement</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustType('ENTREE')}
                    className={`py-2 rounded-xl font-bold border transition-colors cursor-pointer ${
                      adjustType === 'ENTREE' ? 'bg-emerald-100 border-emerald-500 text-emerald-800' : '${theme.colors.bgCardAlt} ${theme.colors.border} ${theme.colors.textSecondary}'
                    }`}
                  >
                    + Entrée / Dotation CSI
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType('SORTIE')}
                    className={`py-2 rounded-xl font-bold border transition-colors cursor-pointer ${
                      adjustType === 'SORTIE' ? 'bg-rose-100 border-rose-500 text-rose-800' : '${theme.colors.bgCardAlt} ${theme.colors.border} ${theme.colors.textSecondary}'
                    }`}
                  >
                    - Sortie / Consommation
                  </button>
                </div>
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Quantité ({adjustingMedocItem.unite})</label>
                <input
                  type="number"
                  min={1}
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Motif du mouvement</label>
                <input
                  type="text"
                  placeholder="Ex: Réapprovisionnement CSI, soin d'urgence..."
                  value={adjustMotif}
                  onChange={(e) => setAdjustMotif(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setAdjustingMedocItem(null)}
                  className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt}`}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleApplyMedocAdjustment}
                  className="px-4 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Confirmer le Mouvement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* SOUS-ONGLET 5: TABLEAU DE BORD GRAPHIQUE RECHARTS & ALERTES SANITAIRES    */}
      {/* ========================================================================= */}
      {santeTab === 'DASHBOARD_GRAPHIQUE' && (
        <SanteScolaireAnalyticsDashboard
          theme={theme}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
};
