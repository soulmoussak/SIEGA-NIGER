// Module de Santé Scolaire & Surveillance Épidémiologique (SIGEA Niger - MSP/MEN)
// Suivi des carnets de santé des élèves, campagnes de vaccination PEV et signalement d'urgences sanitaires scolaires

import React, { useState, useEffect } from 'react';
import {
  HeartPulse,
  Syringe,
  AlertTriangle,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  PhoneCall,
  Clock,
  Users,
  MapPin,
  Building,
  ShieldAlert,
  Send,
  PlusCircle,
  Eye,
  Check,
  X,
  Sparkles,
  Droplets,
  Activity,
  Calendar
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';
import { AuditLogger } from '../../../services/auditLogger';

interface CarnetSanteEleve {
  id: string;
  matriculeEleve: string;
  nomPrenom: string;
  classe: string;
  etablissement: string;
  groupeSanguin: string;
  allergies: string[];
  vaccinsValides: string[];
  derniereVisiteMedicale: string;
  statutNutritionnel: 'NORMAL' | 'MODERE' | 'SEVERITE_AIGUE';
  contactParentUrgence: string;
  medecinReferent?: string;
}

interface CampagneVaccinationPEV {
  id: string;
  titre: string;
  typeVaccin: string;
  cibleAges: string;
  dateDebut: string;
  dateFin: string;
  statut: 'EN_COURS' | 'PLANIFIEE' | 'CLOTUREE';
  tauxCouvertureEstime: number;
  partenaireSante: string; // ex: MSP, OMS, UNICEF
  csiResponsable: string;
  coordonnateurNom?: string;
}

interface UrgenceSanitaireSignalement {
  id: string;
  dateHeure: string;
  etablissement: string;
  region: string;
  typeUrgence: 'SUSPICION_EPIDEMIE' | 'INTOXICATION_ALIMENTAIRE' | 'ACCIDENT_GRAVE' | 'CHALEUR_INSOLATION';
  gravite: 'CRITIQUE' | 'HAUTE' | 'MOYENNE';
  description: string;
  nbElevesTouches: number;
  csiContacte: string;
  samuAlerte: boolean;
  statutTraitement: 'EN_COURS' | 'PRIS_EN_CHARGE' | 'RESOLU';
  declarantNom?: string;
}

interface ModuleSanteScolaireCompletProps {
  currentUser?: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleSanteScolaireComplet: React.FC<ModuleSanteScolaireCompletProps> = ({
  currentUser,
  activeSubModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'CARNETS' | 'VACCINATIONS_PEV' | 'SIGNALEMENT_URGENCE' | 'ALERTE_SANITAIRE'>('ALERTE_SANITAIRE');
  const [searchEleve, setSearchEleve] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'san_carnets') setActiveTab('CARNETS');
    else if (activeSubModule === 'san_vaccinations') setActiveTab('VACCINATIONS_PEV');
    else if (activeSubModule === 'san_urgences') setActiveTab('SIGNALEMENT_URGENCE');
    else if (activeSubModule === 'alerte_sanitaire' || activeSubModule === 'san_foyers') setActiveTab('ALERTE_SANITAIRE');
  }, [activeSubModule]);

  // Sous-module Alerte Sanitaire & Foyers Épidémiques
  const [foyersEpidemiques, setFoyersEpidemiques] = useState([
    {
      id: 'EPI-2026-001',
      dateNotification: '2026-03-24 11:20',
      pathologie: 'MÉNINGITE BACTÉRIENNE',
      etablissement: 'CES Franco-Arabe de Dosso',
      region: 'Dosso',
      commune: 'Dosso Ville',
      nombreCasSuspects: 6,
      casHospitalises: 4,
      datePremiersSymptomes: '2026-03-22',
      statutFoyer: 'CONFIRME_DRSP',
      directeurDeclarant: 'M. Harouna Moussa (Principal)',
      contactTel: '+227 96 11 22 33',
      transmissionCSI: true,
      transmissionDRSP: true,
      transmissionSG_MEN: true,
      mesuresPrises: 'Isolement immédiat des élèves fiévreux, suspension des cours collectifs en salle fermée, désinfection.',
      dateInterventionEquipeMobile: '2026-03-24 14:00'
    },
    {
      id: 'EPI-2026-002',
      dateNotification: '2026-03-25 08:45',
      pathologie: 'SUSPICION ROUGEOLE',
      etablissement: 'École Primaire Sabon Gari (Maradi)',
      region: 'Maradi',
      commune: 'Maradi Ville',
      nombreCasSuspects: 11,
      casHospitalises: 2,
      datePremiersSymptomes: '2026-03-23',
      statutFoyer: 'EN_EVALUATION',
      directeurDeclarant: 'Mme Aïcha Boureima (Directrice)',
      contactTel: '+227 90 44 55 66',
      transmissionCSI: true,
      transmissionDRSP: true,
      transmissionSG_MEN: true,
      mesuresPrises: 'Notification urgente CSI Sabon Gari, recensement des carnets vaccinaux PEV.',
      dateInterventionEquipeMobile: 'En attente équipe MSP'
    }
  ]);

  const [showFoyerModal, setShowFoyerModal] = useState(false);
  const [foyerPathologie, setFoyerPathologie] = useState('MÉNINGITE BACTÉRIENNE');
  const [foyerEtablissement, setFoyerEtablissement] = useState('Complexe Scolaire Château 1 (Niamey)');
  const [foyerRegion, setFoyerRegion] = useState('Niamey');
  const [foyerCas, setFoyerCas] = useState(3);
  const [foyerSymptomes, setFoyerSymptomes] = useState('Forte fièvre subite, céphalées intenses, raideur nucale constatée sur 3 élèves.');
  const [foyerDirecteur, setFoyerDirecteur] = useState('M. Mamane Bello (Directeur d\'école)');
  const [foyerTel, setFoyerTel] = useState('+227 96 88 99 00');

  // Données carnets de santé (avec création interactive)
  const [carnets, setCarnets] = useState<CarnetSanteEleve[]>([
    {
      id: 'CS-01',
      matriculeEleve: 'NIM-2026-NIA-00412',
      nomPrenom: 'Amina Moussa Bello',
      classe: 'CM2 - Salle A',
      etablissement: 'Complexe Scolaire Château 1 (Niamey)',
      groupeSanguin: 'O+',
      allergies: ['Pénicilline'],
      vaccinsValides: ['BCG', 'Polio Oral', 'Penta 1-2-3', 'MenAfriVac (Méningite A)', 'Rougeole-Rubéole'],
      derniereVisiteMedicale: '2026-09-28',
      statutNutritionnel: 'NORMAL',
      contactParentUrgence: '+227 96 12 34 56 (Père - Moussa Bello)',
      medecinReferent: 'Dr. Aminata Moumouni (CSI Château 1)'
    },
    {
      id: 'CS-02',
      matriculeEleve: 'NIM-2026-NIA-00413',
      nomPrenom: 'Ibrahim Oumarou Saley',
      classe: 'CM2 - Salle A',
      etablissement: 'Complexe Scolaire Château 1 (Niamey)',
      groupeSanguin: 'B+',
      allergies: ['Aucune'],
      vaccinsValides: ['BCG', 'Polio Oral', 'Penta 1-2-3', 'MenAfriVac'],
      derniereVisiteMedicale: '2026-09-29',
      statutNutritionnel: 'NORMAL',
      contactParentUrgence: '+227 90 22 88 11 (Mère - Hadiza Saley)',
      medecinReferent: 'Dr. Aminata Moumouni (CSI Château 1)'
    },
    {
      id: 'CS-03',
      matriculeEleve: 'NIM-2026-MAR-00982',
      nomPrenom: 'Fatima Mahamadou Issa',
      classe: 'CE1 - Salle B',
      etablissement: 'École Primaire Sabon Gari (Maradi)',
      groupeSanguin: 'A+',
      allergies: ['Arachides'],
      vaccinsValides: ['BCG', 'Polio Oral', 'Penta 1-2-3'],
      derniereVisiteMedicale: '2026-05-12',
      statutNutritionnel: 'MODERE',
      contactParentUrgence: '+227 94 55 66 77 (Tuteur - Mahamadou Issa)',
      medecinReferent: 'Infirmier Chef CSI Sabon Gari'
    }
  ]);

  // Campagnes de vaccination PEV en milieu scolaire (avec création interactive)
  const [campagnes, setCampagnes] = useState<CampagneVaccinationPEV[]>([
    {
      id: 'CAMP-PEV-2026-01',
      titre: 'Campagne Nationale Scolaire de Prévention de la Méningite A & Déparasitage',
      typeVaccin: 'MenAfriVac + Albendazole',
      cibleAges: '5 à 14 ans (Élèves du Primaire et Collège)',
      dateDebut: '2026-10-10',
      dateFin: '2026-10-24',
      statut: 'EN_COURS',
      tauxCouvertureEstime: 84,
      partenaireSante: 'Ministère de la Santé Publique & UNICEF',
      csiResponsable: 'CSI Communal Type 2 de Rattachement',
      coordonnateurNom: 'Dr. Hama Garba (DPS_CS / MSP)'
    },
    {
      id: 'CAMP-PEV-2026-02',
      titre: 'Rattrapage Polio & Supplémentation en Vitamine A',
      typeVaccin: 'VPO (Polio Oral) + Vitamine A',
      cibleAges: 'Élèves CI et CP',
      dateDebut: '2026-11-05',
      dateFin: '2026-11-15',
      statut: 'PLANIFIEE',
      tauxCouvertureEstime: 0,
      partenaireSante: 'MSP & OMS',
      csiResponsable: 'Équipes Mobiles de District Sanitaire',
      coordonnateurNom: 'Dr. Mariama Issa (Direction PEV)'
    }
  ]);

  const [isCarnetModalOpen, setIsCarnetModalOpen] = useState(false);
  const [newCarnetForm, setNewCarnetForm] = useState({
    matriculeEleve: 'NIM-2026-NIA-00599',
    nomPrenom: '',
    classe: 'CE2',
    etablissement: 'Complexe Scolaire Château 1 (Niamey)',
    groupeSanguin: 'O+',
    allergiesStr: 'Aucune',
    vaccinsStr: 'BCG, Polio Oral, MenAfriVac',
    statutNutritionnel: 'NORMAL' as CarnetSanteEleve['statutNutritionnel'],
    contactParentUrgence: '+227 96 00 00 00',
    medecinReferent: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Infirmier CSI Rattachement'
  });

  const [isCampagneModalOpen, setIsCampagneModalOpen] = useState(false);
  const [newCampagneForm, setNewCampagneForm] = useState({
    titre: '',
    typeVaccin: 'MenAfriVac + Albendazole',
    cibleAges: '6 à 12 ans (Primaire)',
    dateDebut: new Date().toISOString().slice(0, 10),
    dateFin: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    tauxCouvertureEstime: 25,
    partenaireSante: 'MSP, UNICEF & OMS',
    csiResponsable: 'CSI Communal de Rattachement',
    coordonnateurNom: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Point Focal PEV'
  });

  // Alertes et signalements d'urgence sanitaire
  const [urgences, setUrgences] = useState<UrgenceSanitaireSignalement[]>([
    {
      id: 'URG-2026-001',
      dateHeure: '2026-10-04 11:20',
      etablissement: 'École Primaire Banifandou 2 (Niamey)',
      region: 'Niamey',
      typeUrgence: 'CHALEUR_INSOLATION',
      gravite: 'HAUTE',
      description: '3 élèves pris de vertiges et déshydratation aiguë sous classe paillote à 41°C. Protocole d’hydratation et repos à l’infirmerie.',
      nbElevesTouches: 3,
      csiContacte: 'CSI Banifandou (Tél: 20 73 12 12)',
      samuAlerte: true,
      statutTraitement: 'PRIS_EN_CHARGE'
    },
    {
      id: 'URG-2026-002',
      dateHeure: '2026-09-29 09:45',
      etablissement: 'CES Kaocen (Agadez)',
      region: 'Agadez',
      typeUrgence: 'ACCIDENT_GRAVE',
      gravite: 'CRITIQUE',
      description: 'Fracture ouverte suite à une chute lors de la séance d’EPS.',
      nbElevesTouches: 1,
      csiContacte: 'CHR d’Agadez (Urgences)',
      samuAlerte: true,
      statutTraitement: 'RESOLU'
    }
  ]);

  // Formulaire de nouveau signalement d'urgence
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [newAlerteForm, setNewAlerteForm] = useState({
    etablissement: 'Complexe Scolaire Château 1 (Niamey)',
    typeUrgence: 'CHALEUR_INSOLATION' as any,
    gravite: 'HAUTE' as any,
    description: '',
    nbElevesTouches: 1,
    csiContacte: 'CSI Château 1'
  });

  const handleCreateAlerte = (e: React.FormEvent) => {
    e.preventDefault();
    const newAlert: UrgenceSanitaireSignalement = {
      id: `URG-2026-${Math.floor(100 + Math.random() * 900)}`,
      dateHeure: new Date().toISOString().replace('T', ' ').slice(0, 16),
      etablissement: newAlerteForm.etablissement,
      region: 'Niamey',
      typeUrgence: newAlerteForm.typeUrgence,
      gravite: newAlerteForm.gravite,
      description: newAlerteForm.description || 'Signalement d’urgence sanitaire en cours d’intervention.',
      nbElevesTouches: Number(newAlerteForm.nbElevesTouches),
      csiContacte: newAlerteForm.csiContacte,
      samuAlerte: true,
      statutTraitement: 'EN_COURS'
    };

    setUrgences([newAlert, ...urgences]);
    setIsAlertModalOpen(false);
    setToastMessage(`Alerte transmise immédiatement au CSI (${newAlert.csiContacte}) et au SAMU.`);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const filteredCarnets = carnets.filter(c =>
    c.nomPrenom.toLowerCase().includes(searchEleve.toLowerCase()) ||
    c.matriculeEleve.toLowerCase().includes(searchEleve.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 bg-rose-900 text-white rounded-xl shadow-xl flex items-center gap-3 border border-rose-700 text-sm font-semibold">
          <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage(null)} className="ml-2 text-rose-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bandeau d'En-tête Santé Scolaire */}
      <div className="rounded-2xl border p-5 shadow-xs bg-linear-to-r from-rose-950 via-slate-900 to-emerald-950 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center shrink-0">
              <HeartPulse className="w-7 h-7 text-rose-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30">
                  Division de la Santé Scolaire & Nutrition (MEN / MSP)
                </span>
                <span className="text-slate-400 text-xs">·</span>
                <span className="text-xs text-slate-300">Surveillance Épidémiologique & PEV</span>
              </div>
              <h2 className="text-2xl font-black mt-1 tracking-tight">
                Santé Scolaire & Urgences Épidémiologiques
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                Suivi digitalisé des carnets de santé élèves, déploiement des campagnes de vaccination PEV et signalement d'urgence en liaison directe avec les Centres de Santé Intégrés (CSI).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-center">
            <button
              type="button"
              onClick={() => setIsAlertModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Signaler une Urgence Sanitaire</span>
            </button>
          </div>
        </div>

        {/* Onglets internes */}
        <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-white/10 ">
          <button
            type="button"
            onClick={() => setActiveTab('CARNETS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'CARNETS' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Carnets de Santé des Élèves ({carnets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('VACCINATIONS_PEV')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'VACCINATIONS_PEV' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Campagnes de Vaccination PEV ({campagnes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('SIGNALEMENT_URGENCE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'SIGNALEMENT_URGENCE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Signalements d'Urgences ({urgences.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ALERTE_SANITAIRE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'ALERTE_SANITAIRE' ? 'bg-rose-500 text-white shadow-xs' : 'text-rose-300 hover:bg-rose-500/20'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Foyers Épidémiques & Transmission SG ({foyersEpidemiques.length})</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : CARNETS DE SANTÉ */}
      {activeTab === 'CARNETS' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-slate-900">
                Registres Sanitaires Individuels des Élèves
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Données médicales confidentielles protégées selon la réglementation nationale
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher par nom ou NIM..."
                  value={searchEleve}
                  onChange={(e) => setSearchEleve(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs w-64 focus:outline-hidden"
                />
              </div>
              <button
                type="button"
                onClick={() => setIsCarnetModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Nouveau Carnet Élève</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredCarnets.map((c) => (
              <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-slate-500">{c.matriculeEleve}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Groupe {c.groupeSanguin}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-black text-slate-900">{c.nomPrenom}</h4>
                  <span className="text-xs text-slate-600 block">{c.classe} · {c.etablissement}</span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Allergies :</span>
                    <strong className="text-rose-700">{c.allergies.join(', ') || 'Aucune'}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Statut Nutritionnel :</span>
                    <strong className={c.statutNutritionnel === 'NORMAL' ? 'text-emerald-700' : 'text-amber-700'}>
                      {c.statutNutritionnel}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Dernière visite médicale :</span>
                    <strong>{c.derniereVisiteMedicale}</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500">
                  <span>Urgence parent : {c.contactParentUrgence}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 2 : CAMPAGNES DE VACCINATION PEV */}
      {activeTab === 'VACCINATIONS_PEV' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-lg font-black text-slate-900">
              Campagnes de Vaccination du Programme Élargi de Vaccination (PEV)
            </h3>
            <button
              type="button"
              onClick={() => setIsCampagneModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Nouvelle Campagne PEV</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {campagnes.map((camp) => (
              <div key={camp.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md bg-rose-100 text-rose-900 font-extrabold text-[10px] uppercase">
                    {camp.typeVaccin}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    camp.statut === 'EN_COURS' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {camp.statut === 'EN_COURS' ? '● En cours de déploiement' : 'Planifiée'}
                  </span>
                </div>

                <h4 className="text-sm font-black text-slate-900">{camp.titre}</h4>
                <p className="text-xs text-slate-600">Public cible : {camp.cibleAges}</p>

                <div className="pt-2 border-t border-slate-200/60 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[11px]">Partenaire Santé :</span>
                    <strong className="text-slate-800">{camp.partenaireSante}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">CSI Responsable :</span>
                    <strong className="text-slate-800">{camp.csiResponsable}</strong>
                  </div>
                </div>

                {camp.statut === 'EN_COURS' && (
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-600">Taux de couverture vaccinale :</span>
                      <strong className="text-emerald-700 font-bold">{camp.tauxCouvertureEstime}%</strong>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${camp.tauxCouvertureEstime}%` }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 3 : SIGNALEMENT D'URGENCES */}
      {activeTab === 'SIGNALEMENT_URGENCE' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900">
                Main Courante des Urgences Sanitaires Scolaires
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Transmises directement aux centres de régulation SAMU et aux médecins chefs de district
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsAlertModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Nouveau Signalement</span>
            </button>
          </div>

          <div className="space-y-3">
            {urgences.map((urg) => (
              <div key={urg.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 font-black text-[10px]">
                      {urg.typeUrgence.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">{urg.dateHeure}</span>
                    <span className="text-xs font-bold text-slate-700">· {urg.etablissement} ({urg.region})</span>
                  </div>
                  <p className="text-xs text-slate-800 font-medium mt-1">{urg.description}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1">
                    <span>Élèves affectés : <strong className="text-slate-800">{urg.nbElevesTouches}</strong></span>
                    <span>·</span>
                    <span>CSI Contacté : <strong className="text-slate-800">{urg.csiContacte}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    urg.statutTraitement === 'RESOLU' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {urg.statutTraitement === 'RESOLU' ? '✓ Résolu' : '● En cours de prise en charge'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 4 : SOUS-MODULE ALERTE SANITAIRE & FOYERS ÉPIDÉMIQUES */}
      {activeTab === 'ALERTE_SANITAIRE' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-200">
                    Protocole Rapide MEN - MSP
                  </span>
                  <span className="text-xs text-slate-500">Transmission Automatisée Multipoint</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                  Notification en Temps Réel des Foyers Épidémiques Scolaires
                </h3>
                <p className="text-xs text-slate-600 max-w-2xl mt-1">
                  Permet aux directeurs d'établissements de signaler instantanément toute suspicion d'épidémie (méningite, rougeole, choléra, paludisme grave). Le système route automatiquement l'alerte vers le Centre de Santé Intégré (CSI), la Direction Régionale de la Santé (DRSP) et le Secrétariat Général du MEN.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowFoyerModal(true)}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-sm transition cursor-pointer self-start md:self-auto"
              >
                <PlusCircle className="w-4 h-4" />
                Déclarer un Foyer Épidémique
              </button>
            </div>

            {/* Chiffres clés et statut du routage automatique */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                  {foyersEpidemiques.length}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Foyers Notifiés Actifs</p>
                  <p className="text-[11px] text-slate-500">
                    {foyersEpidemiques.reduce((acc, f) => acc + f.nombreCasSuspects, 0)} élèves suspects
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  100%
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Transmission Automatisée</p>
                  <p className="text-[11px] text-emerald-600 font-semibold">CSI · DRSP · Secrétariat Général MEN</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  &lt; 15 min
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Délai Réponse Équipes Santé</p>
                  <p className="text-[11px] text-slate-500">Prélèvement & cordon sanitaire</p>
                </div>
              </div>
            </div>

            {/* Liste des foyers épidémiques */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Foyers en cours de suivi épidémiologique
              </h4>

              {foyersEpidemiques.map(foyer => (
                <div
                  key={foyer.id}
                  className="p-5 rounded-2xl border border-rose-200 bg-rose-50/30 hover:bg-rose-50/60 transition-colors space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-rose-200/60 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-600 text-white shadow-xs">
                        {foyer.pathologie}
                      </span>
                      <span className="font-mono text-xs text-slate-500">{foyer.id}</span>
                      <span className="text-xs font-bold text-slate-800">· {foyer.etablissement} ({foyer.region})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">Notifié le {foyer.dateNotification}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        {foyer.statutFoyer === 'CONFIRME_DRSP' ? 'Confirmé DRSP' : 'En évaluation terrain'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-slate-500 font-medium">Bilan Épidémique :</p>
                      <p className="font-bold text-slate-800 mt-0.5">
                        {foyer.nombreCasSuspects} cas suspects ({foyer.casHospitalises} hospitalisés)
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Premiers symptômes : <strong>{foyer.datePremiersSymptomes}</strong>
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500 font-medium">Directeur Déclarant :</p>
                      <p className="font-bold text-slate-800 mt-0.5">{foyer.directeurDeclarant}</p>
                      <p className="text-[11px] text-slate-500 font-mono mt-1">{foyer.contactTel}</p>
                    </div>

                    <div>
                      <p className="text-slate-500 font-medium">Routage Automatisé du Signalement :</p>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> CSI Local
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> DRSP Santé
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> SG MEN
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs">
                    <span className="font-bold text-slate-700">Mesures d'urgence et isolement appliquées : </span>
                    <span className="text-slate-600">{foyer.mesuresPrises}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Déclaration Foyer Épidémique Directeurs d'Écoles */}
      {showFoyerModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-rose-950 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <span>Notification Immédiate d'un Foyer Épidémique</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowFoyerModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const newFoyer = {
                  id: `EPI-2026-${String(foyersEpidemiques.length + 1).padStart(3, '0')}`,
                  dateNotification: new Date().toISOString().replace('T', ' ').slice(0, 16),
                  pathologie: foyerPathologie,
                  etablissement: foyerEtablissement,
                  region: foyerRegion,
                  commune: 'Arrondissement scolaire',
                  nombreCasSuspects: Number(foyerCas),
                  casHospitalises: 1,
                  datePremiersSymptomes: new Date().toISOString().slice(0, 10),
                  statutFoyer: 'EN_EVALUATION',
                  directeurDeclarant: foyerDirecteur,
                  contactTel: foyerTel,
                  transmissionCSI: true,
                  transmissionDRSP: true,
                  transmissionSG_MEN: true,
                  mesuresPrises: foyerSymptomes,
                  dateInterventionEquipeMobile: 'Équipe mobile alertée'
                };
                setFoyersEpidemiques([newFoyer, ...foyersEpidemiques]);
                setShowFoyerModal(false);
                setToastMessage(`✓ Alerte foyer épidémique "${foyerPathologie}" transmise en temps réel au CSI, à la DRSP et au Secrétariat Général MEN !`);
                setTimeout(() => setToastMessage(null), 5500);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Pathologie Suspectée :</label>
                <select
                  value={foyerPathologie}
                  onChange={e => setFoyerPathologie(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white font-bold text-rose-700"
                >
                  <option value="MÉNINGITE BACTÉRIENNE">Méningite Bactérienne (Fièvre + Raideur nucale)</option>
                  <option value="SUSPICION ROUGEOLE">Rougeole (Éruption cutanée + Épistaxis / Conjonctivite)</option>
                  <option value="CHOLÉRA / DIARRHÉE PROFUSE">Choléra / Diarrhée Aiguë Aqueuse</option>
                  <option value="PALUDISME GRAVE / ANÉMIE">Paludisme Grave Collectif</option>
                  <option value="DIPHTÉRIE">Diphtérie / Angine à fausses membranes</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Établissement Scolaire :</label>
                  <input
                    type="text"
                    required
                    value={foyerEtablissement}
                    onChange={e => setFoyerEtablissement(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région :</label>
                  <select
                    value={foyerRegion}
                    onChange={e => setFoyerRegion(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nombre d'élèves touchés :</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={foyerCas}
                    onChange={e => setFoyerCas(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Téléphone d'Urgence :</label>
                  <input
                    type="text"
                    required
                    value={foyerTel}
                    onChange={e => setFoyerTel(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description des Symptômes & Mesures d'Isolement :</label>
                <textarea
                  rows={3}
                  required
                  value={foyerSymptomes}
                  onChange={e => setFoyerSymptomes(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Acheminement automatique :</strong> Dès validation, l'alerte est simultanément transmise par passerelle sécurisée au médecin-chef du CSI, au Directeur Régional de la Santé (DRSP) et au Secrétaire Général du MEN.
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowFoyerModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer shadow-xs"
                >
                  Diffuser l'Alerte Sanitaire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nouveau Signalement */}
      {isAlertModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-rose-950 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>Déclencher une Alerte Sanitaire</span>
              </h3>
              <button type="button" onClick={() => setIsAlertModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAlerte} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Établissement :</label>
                <input
                  type="text"
                  required
                  value={newAlerteForm.etablissement}
                  onChange={(e) => setNewAlerteForm({ ...newAlerteForm, etablissement: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Type d'Urgence :</label>
                  <select
                    value={newAlerteForm.typeUrgence}
                    onChange={(e) => setNewAlerteForm({ ...newAlerteForm, typeUrgence: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="CHALEUR_INSOLATION">Insolation / Canicule</option>
                    <option value="SUSPICION_EPIDEMIE">Suspicion Épidémie</option>
                    <option value="INTOXICATION_ALIMENTAIRE">Intoxication Cantine</option>
                    <option value="ACCIDENT_GRAVE">Accident Scolaire</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Élèves concernés :</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newAlerteForm.nbElevesTouches}
                    onChange={(e) => setNewAlerteForm({ ...newAlerteForm, nbElevesTouches: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description des Symptômes / Faits :</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Décrivez précisément l'état des élèves..."
                  value={newAlerteForm.description}
                  onChange={(e) => setNewAlerteForm({ ...newAlerteForm, description: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">CSI de rattachement alerté :</label>
                <input
                  type="text"
                  required
                  value={newAlerteForm.csiContacte}
                  onChange={(e) => setNewAlerteForm({ ...newAlerteForm, csiContacte: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAlertModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
                >
                  Déclencher l'Alerte SAMU/CSI
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Création Carnet de Santé Élève */}
      {isCarnetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-emerald-600" />
                <span>Enrôler un Carnet de Santé Élève</span>
              </h3>
              <button type="button" onClick={() => setIsCarnetModalOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                const created: CarnetSanteEleve = {
                  id: `CS-${String(carnets.length + 1).padStart(2, '0')}`,
                  matriculeEleve: newCarnetForm.matriculeEleve,
                  nomPrenom: newCarnetForm.nomPrenom,
                  classe: newCarnetForm.classe,
                  etablissement: newCarnetForm.etablissement,
                  groupeSanguin: newCarnetForm.groupeSanguin,
                  allergies: newCarnetForm.allergiesStr.split(',').map(s => s.trim()).filter(Boolean),
                  vaccinsValides: newCarnetForm.vaccinsStr.split(',').map(s => s.trim()).filter(Boolean),
                  derniereVisiteMedicale: new Date().toISOString().slice(0, 10),
                  statutNutritionnel: newCarnetForm.statutNutritionnel,
                  contactParentUrgence: newCarnetForm.contactParentUrgence,
                  medecinReferent: newCarnetForm.medecinReferent
                };
                setCarnets(prev => [created, ...prev]);
                if (currentUser) {
                  AuditLogger.log({
                    login: currentUser.login,
                    role: currentUser.role,
                    action: 'CREATION_CARNET_SANTE_ELEVE',
                    entite: 'SANTE_SCOLAIRE',
                    entiteId: created.matriculeEleve,
                    baseLegaleConcernee: 'Protocole MEN-MSP',
                    statut: 'SUCCES'
                  });
                }
                setIsCarnetModalOpen(false);
                setToastMessage(`Carnet de santé créé pour ${created.nomPrenom} (${created.matriculeEleve}).`);
                setTimeout(() => setToastMessage(null), 4500);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom & Prénom Élève * :</label>
                  <input
                    type="text"
                    required
                    value={newCarnetForm.nomPrenom}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, nomPrenom: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Matricule NIM :</label>
                  <input
                    type="text"
                    required
                    value={newCarnetForm.matriculeEleve}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, matriculeEleve: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Classe :</label>
                  <input
                    type="text"
                    value={newCarnetForm.classe}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, classe: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Groupe Sanguin :</label>
                  <select
                    value={newCarnetForm.groupeSanguin}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, groupeSanguin: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nutrition :</label>
                  <select
                    value={newCarnetForm.statutNutritionnel}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, statutNutritionnel: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="MODERE">Modéré (MAS/MAM)</option>
                    <option value="SEVERITE_AIGUE">Sévère Aiguë (CRENAS)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Établissement :</label>
                <input
                  type="text"
                  required
                  value={newCarnetForm.etablissement}
                  onChange={e => setNewCarnetForm({ ...newCarnetForm, etablissement: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Médecin / Infirmier Référent (Acteur) :</label>
                  <input
                    type="text"
                    required
                    value={newCarnetForm.medecinReferent}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, medecinReferent: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Contact Parent Urgence :</label>
                  <input
                    type="text"
                    required
                    value={newCarnetForm.contactParentUrgence}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, contactParentUrgence: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Allergies (virgule) :</label>
                  <input
                    type="text"
                    value={newCarnetForm.allergiesStr}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, allergiesStr: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Vaccins Validés :</label>
                  <input
                    type="text"
                    value={newCarnetForm.vaccinsStr}
                    onChange={e => setNewCarnetForm({ ...newCarnetForm, vaccinsStr: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button type="button" onClick={() => setIsCarnetModalOpen(false)} className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-bold">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer">
                  Enregistrer le Carnet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Création Campagne PEV */}
      {isCampagneModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Syringe className="w-5 h-5 text-rose-600" />
                <span>Planifier une Campagne PEV en Milieu Scolaire</span>
              </h3>
              <button type="button" onClick={() => setIsCampagneModalOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                const created: CampagneVaccinationPEV = {
                  id: `CAMP-PEV-2026-0${campagnes.length + 1}`,
                  titre: newCampagneForm.titre,
                  typeVaccin: newCampagneForm.typeVaccin,
                  cibleAges: newCampagneForm.cibleAges,
                  dateDebut: newCampagneForm.dateDebut,
                  dateFin: newCampagneForm.dateFin,
                  statut: 'EN_COURS',
                  tauxCouvertureEstime: Number(newCampagneForm.tauxCouvertureEstime),
                  partenaireSante: newCampagneForm.partenaireSante,
                  csiResponsable: newCampagneForm.csiResponsable,
                  coordonnateurNom: newCampagneForm.coordonnateurNom
                };
                setCampagnes(prev => [created, ...prev]);
                setIsCampagneModalOpen(false);
                setToastMessage(`Campagne PEV « ${created.titre} » enregistrée et activée.`);
                setTimeout(() => setToastMessage(null), 4500);
              }}
              className="space-y-3"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Intitulé de la Campagne * :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Campagne Supplémentation Fer-Acide Folique Collégiennes"
                  value={newCampagneForm.titre}
                  onChange={e => setNewCampagneForm({ ...newCampagneForm, titre: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Vaccin / Intrant :</label>
                  <input
                    type="text"
                    required
                    value={newCampagneForm.typeVaccin}
                    onChange={e => setNewCampagneForm({ ...newCampagneForm, typeVaccin: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cible d'Âge / Cycle :</label>
                  <input
                    type="text"
                    required
                    value={newCampagneForm.cibleAges}
                    onChange={e => setNewCampagneForm({ ...newCampagneForm, cibleAges: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Début :</label>
                  <input
                    type="date"
                    value={newCampagneForm.dateDebut}
                    onChange={e => setNewCampagneForm({ ...newCampagneForm, dateDebut: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fin :</label>
                  <input
                    type="date"
                    value={newCampagneForm.dateFin}
                    onChange={e => setNewCampagneForm({ ...newCampagneForm, dateFin: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Couverture % :</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={newCampagneForm.tauxCouvertureEstime}
                    onChange={e => setNewCampagneForm({ ...newCampagneForm, tauxCouvertureEstime: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Partenaires Santé :</label>
                  <input
                    type="text"
                    value={newCampagneForm.partenaireSante}
                    onChange={e => setNewCampagneForm({ ...newCampagneForm, partenaireSante: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">CSI & Coordonnateur (Acteur) :</label>
                  <input
                    type="text"
                    value={newCampagneForm.coordonnateurNom}
                    onChange={e => setNewCampagneForm({ ...newCampagneForm, coordonnateurNom: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button type="button" onClick={() => setIsCampagneModalOpen(false)} className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-bold">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer">
                  Lancer la Campagne PEV
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
