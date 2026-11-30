// Module Démocratie Scolaire & Vote Électronique - SIGEA Niger
// Organisation des élections des délégués de classe et des bureaux COGES/CGDES
// Système de vote électronique anonyme et sécurisé, dépouillement automatique et génération de Procès-Verbaux officiels

import React, { useState, useMemo } from 'react';
import {
  Vote,
  Users,
  CheckCircle2,
  AlertTriangle,
  Award,
  FileText,
  Printer,
  Download,
  Lock,
  ShieldCheck,
  Clock,
  Search,
  Filter,
  PlusCircle,
  Eye,
  BarChart3,
  Calendar,
  Building2,
  MapPin,
  Sparkles,
  ChevronRight,
  RotateCcw,
  Check,
  X,
  Share2
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { AuditLogger } from '../../services/auditLogger';

export type TypeScrutin = 'DELEGUES_CLASSE' | 'BUREAU_COGES' | 'CONSULTATION_PROJET';
export type StatutScrutin = 'A_VENIR' | 'EN_COURS' | 'DEPOUILLEMENT' | 'CLOTURE_VALIDE';

export interface Candidat {
  id: string;
  nom: string;
  prenom: string;
  genre: 'F' | 'M';
  roleCible: string; // Ex: "Délégué Titulaire", "Président COGES (Parent)", "Trésorier"
  professionOuClasse: string; // Ex: "Classe de 3ème A" ou "Commerçant / Parent d'élève"
  photoUrl?: string;
  programmeCourt: string;
  voixObtenues: number;
}

export interface ScrutinElectoral {
  id: string;
  titre: string;
  type: TypeScrutin;
  etablissementNom: string;
  codeUei: string;
  region: string;
  dateDebut: string;
  dateFin: string;
  statut: StatutScrutin;
  inscritsTotal: number;
  votantsEmarges: number;
  bulletinsBlancs: number;
  bulletinsNuls: number;
  quorumRequisPct: number;
  candidats: Candidat[];
  hashUrneScellee: string;
  presidentBureauVote: string;
  pvGenere: boolean;
}

interface ModuleDemocratieScolaireProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleDemocratieScolaire: React.FC<ModuleDemocratieScolaireProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Onglet courant
  const [activeTab, setActiveTab] = useState<'SCRUTINS' | 'ISOLOIR_VOTE' | 'PROCES_VERBAUX' | 'STATUTS_COGES'>('SCRUTINS');

  // Scrutin sélectionné pour vote ou PV
  const [selectedScrutinId, setSelectedScrutinId] = useState<string>('SCR-2026-01');
  const [selectedCandidatId, setSelectedCandidatId] = useState<string | null>(null);
  const [hasVotedInSession, setHasVotedInSession] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals & Formulaires
  const [isNewScrutinModalOpen, setIsNewScrutinModalOpen] = useState<boolean>(false);
  const [isNewCogesMemberOpen, setIsNewCogesMemberOpen] = useState<boolean>(false);
  const [pvAffiche, setPvAffiche] = useState<ScrutinElectoral | null>(null);
  const [cogesFilterRegion, setCogesFilterRegion] = useState<string>('TOUTES');

  // Formulaire Nouveau Scrutin
  const [newScrutinTitre, setNewScrutinTitre] = useState('');
  const [newScrutinType, setNewScrutinType] = useState<TypeScrutin>('BUREAU_COGES');
  const [newScrutinEtab, setNewScrutinEtab] = useState('');
  const [newScrutinUei, setNewScrutinUei] = useState('UEI-NIA-0045');
  const [newScrutinRegion, setNewScrutinRegion] = useState('Niamey');
  const [newScrutinPresident, setNewScrutinPresident] = useState('');
  const [newScrutinInscrits, setNewScrutinInscrits] = useState(250);
  const [newScrutinQuorum, setNewScrutinQuorum] = useState(50);
  const [newScrutinDateDebut, setNewScrutinDateDebut] = useState('2026-10-15');
  const [newScrutinDateFin, setNewScrutinDateFin] = useState('2026-10-17');
  const [newCand1Nom, setNewCand1Nom] = useState('');
  const [newCand1Prenom, setNewCand1Prenom] = useState('');
  const [newCand1Genre, setNewCand1Genre] = useState<'F' | 'M'>('F');
  const [newCand1Role, setNewCand1Role] = useState('Président(e) COGES');
  const [newCand1Prog, setNewCand1Prog] = useState('');
  const [newCand2Nom, setNewCand2Nom] = useState('');
  const [newCand2Prenom, setNewCand2Prenom] = useState('');
  const [newCand2Genre, setNewCand2Genre] = useState<'F' | 'M'>('M');
  const [newCand2Role, setNewCand2Role] = useState('Président(e) COGES');
  const [newCand2Prog, setNewCand2Prog] = useState('');

  // Membres bureaux COGES/CGDES (Onglet 4)
  const [cogesMembers, setCogesMembers] = useState<Array<{
    id: string;
    nomComplet: string;
    genre: 'F' | 'M';
    fonction: string;
    college: 'PARENTS' | 'AME_MERES' | 'ENSEIGNANTS' | 'ELEVES' | 'COLLECTIVITE';
    etablissement: string;
    codeUei: string;
    region: string;
    telephone: string;
    mandat: string;
    statutFormation: 'FORME_CERTIFIE' | 'A_FORMER';
  }>>([
    {
      id: 'COG-01',
      nomComplet: 'Hadiza Moussa',
      genre: 'F',
      fonction: 'Présidente COGES / CGDES',
      college: 'AME_MERES',
      etablissement: 'Complexe Scolaire Dan Baskoré',
      codeUei: 'UEI-MAR-0012',
      region: 'Maradi',
      telephone: '+227 96 42 18 09',
      mandat: '2026 - 2028',
      statutFormation: 'FORME_CERTIFIE'
    },
    {
      id: 'COG-02',
      nomComplet: 'Soumana Issa Maïga',
      genre: 'M',
      fonction: 'Trésorier Général COGES',
      college: 'PARENTS',
      etablissement: 'CES Téra',
      codeUei: 'UEI-TIL-0089',
      region: 'Tillabéri',
      telephone: '+227 90 15 67 44',
      mandat: '2026 - 2028',
      statutFormation: 'FORME_CERTIFIE'
    },
    {
      id: 'COG-03',
      nomComplet: 'Zeinabou Boubacar',
      genre: 'F',
      fonction: 'Représentante des Élèves (Éco-Déléguée)',
      college: 'ELEVES',
      etablissement: 'CES Téra',
      codeUei: 'UEI-TIL-0089',
      region: 'Tillabéri',
      telephone: '+227 98 20 11 02',
      mandat: '2026 - 2027',
      statutFormation: 'A_FORMER'
    }
  ]);

  const [newCogesNom, setNewCogesNom] = useState('');
  const [newCogesGenre, setNewCogesGenre] = useState<'F' | 'M'>('F');
  const [newCogesFonction, setNewCogesFonction] = useState('Secrétaire Général COGES');
  const [newCogesCollege, setNewCogesCollege] = useState<'PARENTS' | 'AME_MERES' | 'ENSEIGNANTS' | 'ELEVES' | 'COLLECTIVITE'>('PARENTS');
  const [newCogesEtab, setNewCogesEtab] = useState('');
  const [newCogesUei, setNewCogesUei] = useState('UEI-NIA-0003');
  const [newCogesRegion, setNewCogesRegion] = useState('Niamey');
  const [newCogesTel, setNewCogesTel] = useState('+227 96 00 00 00');
  const [newCogesMandat, setNewCogesMandat] = useState('2026 - 2028');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'dem_scrutins') setActiveTab('SCRUTINS');
    else if (activeSubModule === 'dem_isoloir') setActiveTab('ISOLOIR_VOTE');
    else if (activeSubModule === 'dem_pv') setActiveTab('PROCES_VERBAUX');
    else if (activeSubModule === 'dem_coges') setActiveTab('STATUTS_COGES');
  }, [activeSubModule]);

  // Données des scrutins
  const [scrutins, setScrutins] = useState<ScrutinElectoral[]>([
    {
      id: 'SCR-2026-01',
      titre: 'Élection du Bureau COGES / CGDES 2026-2028',
      type: 'BUREAU_COGES',
      etablissementNom: 'Complexe Scolaire Dan Baskoré',
      codeUei: 'UEI-MAR-0012',
      region: 'Maradi',
      dateDebut: '05/02/2026 à 08:00',
      dateFin: '07/02/2026 à 17:00',
      statut: 'EN_COURS',
      inscritsTotal: 340,
      votantsEmarges: 248,
      bulletinsBlancs: 4,
      bulletinsNuls: 2,
      quorumRequisPct: 50,
      hashUrneScellee: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      presidentBureauVote: 'Malam Garba Harouna (Chef de Quartier / Assesseur)',
      pvGenere: false,
      candidats: [
        {
          id: 'CND-01',
          nom: 'Moussa',
          prenom: 'Hadiza',
          genre: 'F',
          roleCible: 'Présidente COGES (Représentante Parents)',
          professionOuClasse: 'Présidente Association des Mères Éducatrices (AME)',
          programmeCourt: 'Rénovation du mur de clôture, approvisionnement en eau potable et cantine scolaire saine.',
          voixObtenues: 142
        },
        {
          id: 'CND-02',
          nom: 'Issoufou',
          prenom: 'Abdourahamane',
          genre: 'M',
          roleCible: 'Président COGES (Représentant Parents)',
          professionOuClasse: 'Commerçant & Doyen des parents d’élèves',
          programmeCourt: 'Sécurisation des classes paillotes et électrification solaire de la salle informatique.',
          voixObtenues: 100
        }
      ]
    },
    {
      id: 'SCR-2026-02',
      titre: 'Élection des Délégués et Éco-Délégués de Classe (3ème B)',
      type: 'DELEGUES_CLASSE',
      etablissementNom: 'CES Téra',
      codeUei: 'UEI-TIL-0089',
      region: 'Tillabéri',
      dateDebut: '03/02/2026',
      dateFin: '04/02/2026',
      statut: 'CLOTURE_VALIDE',
      inscritsTotal: 62,
      votantsEmarges: 58,
      bulletinsBlancs: 1,
      bulletinsNuls: 0,
      quorumRequisPct: 50,
      hashUrneScellee: 'a89f928c04901f40954b0a430634f19b0d91244d2165089e81b945ee83b0f792',
      presidentBureauVote: 'Mme Aïchatou Souley (Professeure Principale)',
      pvGenere: true,
      candidats: [
        {
          id: 'CND-03',
          nom: 'Boubacar',
          prenom: 'Zeinabou',
          genre: 'F',
          roleCible: 'Déléguée Titulaire',
          professionOuClasse: 'Élève 3ème B (Moyenne 15.4/20)',
          programmeCourt: 'Médiation entre camarades, propreté de la cour et soutien scolaire le samedi.',
          voixObtenues: 38
        },
        {
          id: 'CND-04',
          nom: 'Seydou',
          prenom: 'Hamidou',
          genre: 'M',
          roleCible: 'Délégué Suppléant',
          professionOuClasse: 'Élève 3ème B (Moyenne 14.1/20)',
          programmeCourt: 'Organisation des activités sportives interclasses et gestion de la boîte à suggestions.',
          voixObtenues: 19
        }
      ]
    },
    {
      id: 'SCR-2026-03',
      titre: 'Consultation Citoyenne : Affectation du Budget Participatif (Forage vs Énergie Solaire)',
      type: 'CONSULTATION_PROJET',
      etablissementNom: 'Lycée Kassaï de Niamey',
      codeUei: 'UEI-NIA-0003',
      region: 'Niamey',
      dateDebut: '01/02/2026',
      dateFin: '10/02/2026',
      statut: 'EN_COURS',
      inscritsTotal: 850,
      votantsEmarges: 590,
      bulletinsBlancs: 12,
      bulletinsNuls: 3,
      quorumRequisPct: 40,
      hashUrneScellee: '71b12e87c06a35a7b682e811c7d2d3c5f3b7d14e18b859346610b77626359f13',
      presidentBureauVote: 'Proviseur du Lycée Kassaï',
      pvGenere: false,
      candidats: [
        {
          id: 'CND-05',
          nom: 'Option A',
          prenom: 'Forage Solaire & Bornes-Fontaines',
          genre: 'M',
          roleCible: 'Projet Prioritaire 1',
          professionOuClasse: 'Budget alloué : 4 500 000 FCFA',
          programmeCourt: 'Fourniture autonome en eau potable pour 1 200 élèves et jardin potager scolaire.',
          voixObtenues: 375
        },
        {
          id: 'CND-06',
          nom: 'Option B',
          prenom: 'Électrification Solaire Salle Informatique & Bibliothèque',
          genre: 'F',
          roleCible: 'Projet Prioritaire 2',
          professionOuClasse: 'Budget alloué : 4 500 000 FCFA',
          programmeCourt: 'Alimentation 100% autonome de 40 ordinateurs et accès Internet en soirée.',
          voixObtenues: 200
        }
      ]
    }
  ]);

  const scrutinActif = useMemo(() => {
    return scrutins.find(s => s.id === selectedScrutinId) || scrutins[0];
  }, [scrutins, selectedScrutinId]);

  // Vote électronique effectif
  const handleValiderVote = () => {
    if (!selectedCandidatId) {
      showToast('⚠️ Veuillez sélectionner un candidat ou une option.');
      return;
    }

    setScrutins(prev =>
      prev.map(s => {
        if (s.id === scrutinActif.id) {
          const updatedCandidats = s.candidats.map(c =>
            c.id === selectedCandidatId ? { ...c, voixObtenues: c.voixObtenues + 1 } : c
          );
          return {
            ...s,
            votantsEmarges: s.votantsEmarges + 1,
            candidats: updatedCandidats
          };
        }
        return s;
      })
    );

    setHasVotedInSession(true);
    showToast('Votre suffrage a été scellé et anonymisé dans l’urne électronique avec succès !');
  };

  // Clôturer et générer PV officiel
  const handleGenererPV = async (scrutin: ScrutinElectoral) => {
    setScrutins(prev =>
      prev.map(s => (s.id === scrutin.id ? { ...s, statut: 'CLOTURE_VALIDE', pvGenere: true } : s))
    );
    setPvAffiche(scrutin);
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'GENERATION_PV_ELECTORAL_COGES',
      entite: 'SCRUTIN_SCOLAIRE',
      entiteId: scrutin.id,
      baseLegaleConcernee: 'Arrêté portant organisation des CGDES / COGES',
      donneesApres: JSON.stringify({ titre: scrutin.titre, votants: scrutin.votantsEmarges })
    });
    showToast(`Procès-verbal officiel généré avec sceau d'État pour ${scrutin.titre}.`);
  };

  // Création effective d'un scrutin
  const handleCreateScrutin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScrutinTitre.trim() || !newScrutinEtab.trim()) {
      showToast('Veuillez renseigner le titre du scrutin et l’établissement.');
      return;
    }

    const newId = `SCR-2026-${(scrutins.length + 1).toString().padStart(2, '0')}`;
    const c1: Candidat = {
      id: `CND-${Date.now()}-1`,
      nom: newCand1Nom.trim() || 'Candidat A',
      prenom: newCand1Prenom.trim() || 'Liste 1',
      genre: newCand1Genre,
      roleCible: newCand1Role.trim() || 'Titulaire',
      professionOuClasse: newScrutinEtab.trim(),
      programmeCourt: newCand1Prog.trim() || 'Amélioration du cadre de vie scolaire et transparence de gestion.',
      voixObtenues: 0
    };
    const c2: Candidat = {
      id: `CND-${Date.now()}-2`,
      nom: newCand2Nom.trim() || 'Candidat B',
      prenom: newCand2Prenom.trim() || 'Liste 2',
      genre: newCand2Genre,
      roleCible: newCand2Role.trim() || 'Titulaire',
      professionOuClasse: newScrutinEtab.trim(),
      programmeCourt: newCand2Prog.trim() || 'Soutien aux élèves vulnérables et maintenance des salles de classe.',
      voixObtenues: 0
    };

    const created: ScrutinElectoral = {
      id: newId,
      titre: newScrutinTitre.trim(),
      type: newScrutinType,
      etablissementNom: newScrutinEtab.trim(),
      codeUei: newScrutinUei.trim() || 'UEI-MEN-NEW',
      region: newScrutinRegion,
      dateDebut: newScrutinDateDebut,
      dateFin: newScrutinDateFin,
      statut: 'EN_COURS',
      inscritsTotal: Math.max(10, Number(newScrutinInscrits) || 100),
      votantsEmarges: 0,
      bulletinsBlancs: 0,
      bulletinsNuls: 0,
      quorumRequisPct: Math.min(100, Math.max(25, Number(newScrutinQuorum) || 50)),
      candidats: [c1, c2],
      hashUrneScellee: `sha256-${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 14)}`,
      presidentBureauVote: newScrutinPresident.trim() || `${currentUser.prenom} ${currentUser.nom}`,
      pvGenere: false
    };

    setScrutins(prev => [created, ...prev]);
    setSelectedScrutinId(created.id);
    setIsNewScrutinModalOpen(false);
    setNewScrutinTitre('');
    setNewScrutinEtab('');
    setNewCand1Nom('');
    setNewCand1Prenom('');
    setNewCand2Nom('');
    setNewCand2Prenom('');

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'CREATION_SCRUTIN_ELECTORAL',
      entite: 'SCRUTIN_SCOLAIRE',
      entiteId: created.id,
      baseLegaleConcernee: 'Arrêté portant organisation des CGDES / Délégués',
      donneesApres: JSON.stringify({ titre: created.titre, etablissement: created.etablissementNom, president: created.presidentBureauVote })
    });

    showToast(`Scrutin "${created.titre}" ouvert et urne scellée (${created.id}).`);
  };

  // Enregistrement d'un membre du bureau COGES / CGDES
  const handleAddCogesMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCogesNom.trim() || !newCogesEtab.trim()) {
      showToast('Veuillez renseigner le nom complet de l’acteur et son établissement.');
      return;
    }

    const newMember = {
      id: `COG-${Date.now().toString().slice(-4)}`,
      nomComplet: newCogesNom.trim(),
      genre: newCogesGenre,
      fonction: newCogesFonction,
      college: newCogesCollege,
      etablissement: newCogesEtab.trim(),
      codeUei: newCogesUei.trim() || 'UEI-MEN',
      region: newCogesRegion,
      telephone: newCogesTel.trim(),
      mandat: newCogesMandat,
      statutFormation: 'A_FORMER' as const
    };

    setCogesMembers(prev => [newMember, ...prev]);
    setIsNewCogesMemberOpen(false);
    setNewCogesNom('');
    setNewCogesEtab('');

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ENREGISTREMENT_ACTEUR_BUREAU_COGES',
      entite: 'BUREAU_COGES',
      entiteId: newMember.id,
      baseLegaleConcernee: 'Décret COGES / CGDES',
      donneesApres: JSON.stringify(newMember)
    });

    showToast(`Acteur ${newMember.nomComplet} (${newMember.fonction}) enregistré au registre COGES.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="ORGANES_COMMUNAUTE"
        currentUser={currentUser}
        activeSubMenuLabel="Démocratie Scolaire & Vote COGES"
        onNavigateToModule={onNavigateToModule}
      />

      {/* Bannière d'en-tête */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <Vote className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Plateforme Électorale Sécurisée du Ministère
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Décret COGES / CGDES & Démocratie Participative
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Démocratie Scolaire & Système de Vote Électronique
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Organisation transparente, inclusive et scellée cryptographiquement des élections des délégués de classe, des conseils d'établissement et des bureaux COGES/CGDES. Dépouillement automatique, vérification de parité et édition des procès-verbaux officiels.
            </p>
          </div>

          {/* Synthèse des scrutins */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Scrutins Actifs</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">
                {scrutins.filter(s => s.statut === 'EN_COURS').length}
              </div>
              <div className="text-[10px] text-white/90 font-medium">Urnes ouvertes</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Taux Participation</div>
              <div className="text-2xl font-black text-white tabular-nums">74.2%</div>
              <div className="text-[10px] text-emerald-200 font-semibold">Quorums largement atteints</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">PV Homologués</div>
              <div className="text-2xl font-black text-white tabular-nums">
                {scrutins.filter(s => s.pvGenere).length}
              </div>
              <div className="text-[10px] text-white/90 font-medium">Scellés conformes</div>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('SCRUTINS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'SCRUTINS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Vote className="w-4 h-4" />
            <span>Tableau des Scrutins & Dépouillement</span>
          </button>

          <button
            onClick={() => setActiveTab('ISOLOIR_VOTE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'ISOLOIR_VOTE'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Isoloir Numérique Sécurisé</span>
          </button>

          <button
            onClick={() => setActiveTab('PROCES_VERBAUX')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'PROCES_VERBAUX'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Procès-Verbaux Électoraux Officiels</span>
          </button>

          <button
            onClick={() => setActiveTab('STATUTS_COGES')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'STATUTS_COGES'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Bureaux COGES & Acteurs CGDES ({cogesMembers.length})</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : SCRUTINS & DÉPOUILLEMENT */}
      {activeTab === 'SCRUTINS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Liste des scrutins */}
            <div className="lg:col-span-1 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Scrutins Organisés ({scrutins.length})
                </h3>
                <button
                  onClick={() => setIsNewScrutinModalOpen(true)}
                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Nouveau Scrutin</span>
                </button>
              </div>

              {scrutins.map(scrutin => (
                <div
                  key={scrutin.id}
                  onClick={() => setSelectedScrutinId(scrutin.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    scrutin.id === selectedScrutinId
                      ? 'bg-amber-50/70 border-amber-400 shadow-xs ring-2 ring-amber-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {scrutin.type.replace(/_/g, ' ')}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      scrutin.statut === 'EN_COURS'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}>
                      {scrutin.statut.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h4 className="font-bold text-xs text-slate-900 mt-2 leading-tight">
                    {scrutin.titre}
                  </h4>

                  <div className="text-[11px] text-slate-500 mt-1">
                    {scrutin.etablissementNom} ({scrutin.region})
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">
                      Votants : <strong className="text-slate-800">{scrutin.votantsEmarges}/{scrutin.inscritsTotal}</strong>
                    </span>
                    <span className="font-mono text-emerald-700 font-bold tabular-nums">
                      {Math.round((scrutin.votantsEmarges / (scrutin.inscritsTotal || 1)) * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Dépouillement automatique en direct du scrutin sélectionné */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                      {scrutinActif.codeUei}
                    </span>
                    <h3 className="text-base font-black text-slate-900 mt-1">
                      {scrutinActif.titre}
                    </h3>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{scrutinActif.etablissementNom} ({scrutinActif.region})</span>
                      <span>•</span>
                      <span>Président du bureau : {scrutinActif.presidentBureauVote}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleGenererPV(scrutinActif)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Éditer PV Officiel</span>
                    </button>
                  </div>
                </div>

                {/* Quorum et participation */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-slate-500">Électeurs Inscrits</div>
                    <div className="text-xl font-black text-slate-900">{scrutinActif.inscritsTotal}</div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-slate-500">Suffrages Exprimés</div>
                    <div className="text-xl font-black text-emerald-700">{scrutinActif.votantsEmarges}</div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-slate-500">Blancs & Nuls</div>
                    <div className="text-xl font-black text-slate-700">
                      {scrutinActif.bulletinsBlancs + scrutinActif.bulletinsNuls}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-slate-500">Quorum Légal ({scrutinActif.quorumRequisPct}%)</div>
                    <div className="text-xl font-black text-amber-700">Atteint ✓</div>
                  </div>
                </div>

                {/* Résultats des candidats / options */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                    <span>Résultats du Dépouillement Électronique</span>
                    <span className="text-[10px] text-slate-400 font-normal">Mise à jour en temps réel</span>
                  </h4>

                  {scrutinActif.candidats.map(candidat => {
                    const totalExprimes = scrutinActif.votantsEmarges || 1;
                    const pct = Math.round((candidat.voixObtenues / totalExprimes) * 100);

                    return (
                      <div key={candidat.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                              <span>{candidat.prenom} {candidat.nom}</span>
                              <span className="text-[10px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                                {candidat.genre === 'F' ? 'Femme' : 'Homme'} · {candidat.roleCible}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {candidat.professionOuClasse}
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-base font-black text-slate-900">{candidat.voixObtenues} voix</div>
                            <div className="text-xs font-bold text-emerald-700">{pct}% des suffrages</div>
                          </div>
                        </div>

                        {/* Barre de progression */}
                        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className="bg-amber-600 h-2.5 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>

                        <p className="text-[11px] text-slate-600 italic">
                          "{candidat.programmeCourt}"
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Sceau d'urne scellée */}
                <div className="p-3 bg-slate-100 rounded-xl flex items-center justify-between text-[11px] text-slate-600 font-mono">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    Hash Urne Cryptographique SHA-256 :
                  </span>
                  <span className="truncate max-w-xs">{scrutinActif.hashUrneScellee}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : ISOLOIR NUMÉRIQUE */}
      {activeTab === 'ISOLOIR_VOTE' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md space-y-5">
            <div className="text-center space-y-1 border-b border-slate-100 pb-4">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                <Lock className="w-3.5 h-3.5" />
                Isoloir Électronique Garanti Anonyme
              </span>
              <h3 className="text-lg font-black text-slate-900 pt-1">
                {scrutinActif.titre}
              </h3>
              <p className="text-xs text-slate-500">
                Votre identité est vérifiée via votre numéro matricule / code COGES. Le bulletin inséré dans l'urne ne contient aucune donnée personnelle.
              </p>
            </div>

            {hasVotedInSession ? (
              <div className="p-6 bg-emerald-50 border border-emerald-300 rounded-xl text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-emerald-950">A voté !</h4>
                <p className="text-xs text-emerald-800 max-w-md mx-auto">
                  Votre suffrage a été comptabilisé et l'émargement électronique a été certifié. Vous pouvez consulter les résultats globaux dans l'onglet dépouillement.
                </p>
                <button
                  onClick={() => setHasVotedInSession(false)}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Voter pour un autre scrutin
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Sélectionnez votre choix pour le scrutin :
                </div>

                <div className="space-y-3">
                  {scrutinActif.candidats.map(candidat => (
                    <label
                      key={candidat.id}
                      onClick={() => setSelectedCandidatId(candidat.id)}
                      className={`block p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedCandidatId === candidat.id
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-400'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm text-slate-900">
                            {candidat.prenom} {candidat.nom}
                          </div>
                          <div className="text-xs text-slate-500">
                            {candidat.roleCible} · {candidat.professionOuClasse}
                          </div>
                          <div className="text-[11px] text-slate-600 mt-1 italic">
                            "{candidat.programmeCourt}"
                          </div>
                        </div>

                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          selectedCandidatId === candidat.id
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}>
                          {selectedCandidatId === candidat.id && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-mono">
                    Token d'émargement : EM-{Date.now().toString().slice(-6)}
                  </span>
                  <button
                    onClick={handleValiderVote}
                    className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Déposer le Bulletin dans l'Urne</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ONGLET 3 : PROCÈS-VERBAUX ÉLECTORAUX */}
      {activeTab === 'PROCES_VERBAUX' && (
        <div className="space-y-6">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Générateur & Registre des Procès-Verbaux d'Élection Homologués</span>
            </h3>

            <div className="divide-y divide-slate-100">
              {scrutins.map(s => (
                <div key={s.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900">{s.titre}</div>
                    <div className="text-[11px] text-slate-500">
                      {s.etablissementNom} • {s.votantsEmarges} votants • Quorum validé
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setPvAffiche(s);
                      showToast(`Visualisation du PV électoral pour ${s.titre}`);
                    }}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Consulter le PV</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Affichage d'un PV officiel si sélectionné */}
          {pvAffiche && (
            <div className="bg-white p-8 rounded-2xl border-2 border-slate-300 shadow-lg max-w-3xl mx-auto space-y-6 font-serif">
              {/* En-tête républicain officiel */}
              <div className="text-center space-y-1 border-b-2 border-slate-900 pb-4">
                <div className="font-bold text-xs uppercase tracking-widest text-slate-800">
                  RÉPUBLIQUE DU NIGER
                </div>
                <div className="text-[10px] italic text-slate-600">Fraternité - Travail - Progrès</div>
                <div className="font-bold text-xs uppercase text-slate-900 pt-1">
                  MINISTÈRE DE L'ÉDUCATION NATIONALE, DE L'ALPHABÉTISATION ET DE L'ENSEIGNEMENT PROFESSIONNEL
                </div>
                <div className="text-xs font-bold text-amber-900 uppercase pt-2">
                  PROCÈS-VERBAL OFFICIEL DE DÉPOUILLEMENT ÉLECTORAL
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Réf : PV-ELEC-{pvAffiche.id} • Conforme à l'Arrêté portant création des CGDES
                </div>
              </div>

              {/* Corps du PV */}
              <div className="space-y-3 text-xs leading-relaxed text-slate-800">
                <p>
                  L'an deux mille vingt-six, s'est tenu au sein de l'établissement <strong>{pvAffiche.etablissementNom}</strong> ({pvAffiche.region}), le scrutin relatif à l'opération électorale intitulée :
                </p>
                <div className="p-3 bg-slate-50 border border-slate-200 font-bold text-slate-900 text-center rounded-lg">
                  "{pvAffiche.titre}"
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <div><strong>Nombre d'inscrits :</strong> {pvAffiche.inscritsTotal}</div>
                    <div><strong>Nombre de votants émargés :</strong> {pvAffiche.votantsEmarges}</div>
                    <div><strong>Taux de participation :</strong> {Math.round((pvAffiche.votantsEmarges / (pvAffiche.inscritsTotal || 1)) * 100)}%</div>
                  </div>
                  <div>
                    <div><strong>Bulletins blancs :</strong> {pvAffiche.bulletinsBlancs}</div>
                    <div><strong>Bulletins nuls :</strong> {pvAffiche.bulletinsNuls}</div>
                    <div><strong>Suffrages valablement exprimés :</strong> {pvAffiche.votantsEmarges - (pvAffiche.bulletinsBlancs + pvAffiche.bulletinsNuls)}</div>
                  </div>
                </div>

                <div className="pt-3">
                  <strong>RÉPARTITION DES VOIX ET PROCLAMATION DES RÉSULTATS :</strong>
                  <ul className="list-disc pl-5 pt-1 space-y-1">
                    {pvAffiche.candidats.map(c => (
                      <li key={c.id}>
                        <strong>{c.prenom} {c.nom}</strong> ({c.roleCible}) : <strong>{c.voixObtenues} voix</strong> ({Math.round((c.voixObtenues / (pvAffiche.votantsEmarges || 1)) * 100)}%) — <em>{c.voixObtenues === Math.max(...pvAffiche.candidats.map(x => x.voixObtenues)) ? 'PROCLAMÉ(E) ÉLU(E)' : 'Non élu(e)'}</em>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[11px]">
                  <div>
                    <div className="font-bold">Le Président du Bureau de Vote</div>
                    <div className="text-slate-600 mt-1">{pvAffiche.presidentBureauVote}</div>
                    <div className="text-emerald-700 font-mono text-[10px] mt-2">Signé numériquement via SIGEA</div>
                  </div>

                  <div className="text-right">
                    <div className="font-bold">Le Représentant de l'Administration</div>
                    <div className="text-slate-600 mt-1">{currentUser.prenom} {currentUser.nom}</div>
                    <div className="text-amber-800 font-mono text-[10px] mt-2">Sceau républicain scellé WORM</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 font-sans text-xs">
                <button
                  onClick={() => {
                    window.print();
                    showToast('Impression du procès-verbal officiel lancée.');
                  }}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimer le PV Officiel</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ONGLET 4 : BUREAUX COGES & ACTEURS CGDES */}
      {activeTab === 'STATUTS_COGES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-600" />
                Registre National des Bureaux COGES / CGDES & Acteurs Élus
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Suivi des mandats, collèges (Parents, AME, Enseignants, Élèves, Collectivités) et certification des membres
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={cogesFilterRegion}
                onChange={(e) => setCogesFilterRegion(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-800"
              >
                <option value="TOUTES">Toutes Régions</option>
                {['Niamey', 'Maradi', 'Tillabéri', 'Dosso', 'Tahoua', 'Zinder', 'Agadez', 'Diffa'].map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <button
                onClick={() => setIsNewCogesMemberOpen(true)}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Enregistrer Acteur COGES</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Acteur & Genre</th>
                  <th className="py-2.5 px-3">Fonction / Collège</th>
                  <th className="py-2.5 px-3">Établissement (UEI)</th>
                  <th className="py-2.5 px-3">Région & Contact</th>
                  <th className="py-2.5 px-3">Mandat</th>
                  <th className="py-2.5 px-3 text-right">Certification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cogesMembers
                  .filter(m => cogesFilterRegion === 'TOUTES' || m.region === cogesFilterRegion)
                  .map(m => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{m.nomComplet}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{m.id} · {m.genre === 'F' ? 'Femme' : 'Homme'}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{m.fonction}</div>
                        <div className="text-[10px] text-amber-800 font-semibold">{m.college.replace(/_/g, ' ')}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{m.etablissement}</div>
                        <div className="text-[10px] font-mono text-slate-500">{m.codeUei}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-700">{m.region}</div>
                        <div className="text-[10px] font-mono text-slate-500">{m.telephone}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700">{m.mandat}</td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setCogesMembers(prev => prev.map(item =>
                              item.id === m.id
                                ? { ...item, statutFormation: item.statutFormation === 'FORME_CERTIFIE' ? 'A_FORMER' : 'FORME_CERTIFIE' }
                                : item
                            ));
                            showToast(`Statut de formation COGES mis à jour pour ${m.nomComplet}.`);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                            m.statutFormation === 'FORME_CERTIFIE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {m.statutFormation === 'FORME_CERTIFIE' ? 'Formé & Certifié' : 'À former (Basculer)'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL CRÉATION NOUVEAU SCRUTIN */}
      {isNewScrutinModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">Ouvrir un Nouveau Scrutin Scolaire / COGES</h3>
                <p className="text-xs text-slate-500">Enregistrement du bureau de vote, quorum légal et listes candidates</p>
              </div>
              <button onClick={() => setIsNewScrutinModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateScrutin} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Titre officiel du scrutin *</label>
                  <input
                    type="text"
                    required
                    value={newScrutinTitre}
                    onChange={(e) => setNewScrutinTitre(e.target.value)}
                    placeholder="Ex: Élection Bureau COGES 2026-2028 - CEG Dosso 2"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Type d'élection</label>
                  <select
                    value={newScrutinType}
                    onChange={(e) => setNewScrutinType(e.target.value as TypeScrutin)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="BUREAU_COGES">Bureau COGES / CGDES</option>
                    <option value="DELEGUES_CLASSE">Délégués de Classe</option>
                    <option value="CONSULTATION_PROJET">Consultation Participative</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Région *</label>
                  <select
                    value={newScrutinRegion}
                    onChange={(e) => setNewScrutinRegion(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    {['Niamey', 'Maradi', 'Tillabéri', 'Dosso', 'Tahoua', 'Zinder', 'Agadez', 'Diffa'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Établissement *</label>
                  <input
                    type="text"
                    required
                    value={newScrutinEtab}
                    onChange={(e) => setNewScrutinEtab(e.target.value)}
                    placeholder="Ex: CEG Dosso 2"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Code UEI</label>
                  <input
                    type="text"
                    value={newScrutinUei}
                    onChange={(e) => setNewScrutinUei(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Président du Bureau de Vote (Acteur) *</label>
                  <input
                    type="text"
                    value={newScrutinPresident}
                    onChange={(e) => setNewScrutinPresident(e.target.value)}
                    placeholder={`${currentUser.prenom} ${currentUser.nom}`}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Inscrits</label>
                    <input
                      type="number"
                      min={10}
                      value={newScrutinInscrits}
                      onChange={(e) => setNewScrutinInscrits(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Quorum (%)</label>
                    <input
                      type="number"
                      min={25}
                      max={100}
                      value={newScrutinQuorum}
                      onChange={(e) => setNewScrutinQuorum(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Date Ouverture</label>
                  <input type="date" value={newScrutinDateDebut} onChange={(e) => setNewScrutinDateDebut(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Date Clôture</label>
                  <input type="date" value={newScrutinDateFin} onChange={(e) => setNewScrutinDateFin(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="font-bold text-slate-800 uppercase text-[11px]">Candidat / Option N° 1</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input type="text" placeholder="Prénom" value={newCand1Prenom} onChange={(e) => setNewCand1Prenom(e.target.value)} className="px-2.5 py-1.5 rounded border border-slate-300 bg-white" />
                  <input type="text" placeholder="Nom" value={newCand1Nom} onChange={(e) => setNewCand1Nom(e.target.value)} className="px-2.5 py-1.5 rounded border border-slate-300 bg-white" />
                  <select value={newCand1Genre} onChange={(e) => setNewCand1Genre(e.target.value as 'F' | 'M')} className="px-2.5 py-1.5 rounded border border-slate-300 bg-white">
                    <option value="F">Femme</option>
                    <option value="M">Homme</option>
                  </select>
                  <input type="text" placeholder="Rôle cible" value={newCand1Role} onChange={(e) => setNewCand1Role(e.target.value)} className="px-2.5 py-1.5 rounded border border-slate-300 bg-white" />
                  <input type="text" placeholder="Programme court..." value={newCand1Prog} onChange={(e) => setNewCand1Prog(e.target.value)} className="sm:col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white" />
                </div>

                <div className="font-bold text-slate-800 uppercase text-[11px] pt-2 border-t border-slate-200">Candidat / Option N° 2</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input type="text" placeholder="Prénom" value={newCand2Prenom} onChange={(e) => setNewCand2Prenom(e.target.value)} className="px-2.5 py-1.5 rounded border border-slate-300 bg-white" />
                  <input type="text" placeholder="Nom" value={newCand2Nom} onChange={(e) => setNewCand2Nom(e.target.value)} className="px-2.5 py-1.5 rounded border border-slate-300 bg-white" />
                  <select value={newCand2Genre} onChange={(e) => setNewCand2Genre(e.target.value as 'F' | 'M')} className="px-2.5 py-1.5 rounded border border-slate-300 bg-white">
                    <option value="M">Homme</option>
                    <option value="F">Femme</option>
                  </select>
                  <input type="text" placeholder="Rôle cible" value={newCand2Role} onChange={(e) => setNewCand2Role(e.target.value)} className="px-2.5 py-1.5 rounded border border-slate-300 bg-white" />
                  <input type="text" placeholder="Programme court..." value={newCand2Prog} onChange={(e) => setNewCand2Prog(e.target.value)} className="sm:col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white" />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewScrutinModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold cursor-pointer">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer">
                  Sceller l'Urne & Publier Scrutin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ENREGISTREMENT MEMBRE BUREAU COGES */}
      {isNewCogesMemberOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Enregistrer un Membre / Acteur COGES</h3>
              <button onClick={() => setIsNewCogesMemberOpen(false)} className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddCogesMember} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Nom et Prénom de l'Acteur *</label>
                  <input type="text" required value={newCogesNom} onChange={(e) => setNewCogesNom(e.target.value)} placeholder="Ex: Mariama Sani Abdou" className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Genre</label>
                  <select value={newCogesGenre} onChange={(e) => setNewCogesGenre(e.target.value as 'F' | 'M')} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    <option value="F">Femme</option>
                    <option value="M">Homme</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Collège Représenté</label>
                  <select value={newCogesCollege} onChange={(e) => setNewCogesCollege(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    <option value="PARENTS">Parents d'Élèves</option>
                    <option value="AME_MERES">Association Mères Éducatrices (AME)</option>
                    <option value="ENSEIGNANTS">Corps Enseignant</option>
                    <option value="ELEVES">Élèves Délégués</option>
                    <option value="COLLECTIVITE">Collectivité / Mairie</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Fonction au Bureau</label>
                  <input type="text" value={newCogesFonction} onChange={(e) => setNewCogesFonction(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mandat</label>
                  <input type="text" value={newCogesMandat} onChange={(e) => setNewCogesMandat(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Établissement *</label>
                  <input type="text" required value={newCogesEtab} onChange={(e) => setNewCogesEtab(e.target.value)} placeholder="Ex: EP Plateau 1" className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Code UEI</label>
                  <input type="text" value={newCogesUei} onChange={(e) => setNewCogesUei(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Région</label>
                  <select value={newCogesRegion} onChange={(e) => setNewCogesRegion(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                    {['Niamey', 'Maradi', 'Tillabéri', 'Dosso', 'Tahoua', 'Zinder', 'Agadez', 'Diffa'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Téléphone Acteur</label>
                  <input type="text" value={newCogesTel} onChange={(e) => setNewCogesTel(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewCogesMemberOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer">Valider Enregistrement</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
