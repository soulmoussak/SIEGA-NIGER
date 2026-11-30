import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Fingerprint,
  ShieldCheck,
  AlertTriangle,
  Users,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  FileDown,
  Printer,
  QrCode,
  Wifi,
  Sparkles,
  Building,
  GraduationCap,
  Briefcase,
  Layers,
  RefreshCw,
  Eye,
  RotateCw,
  Lock,
  Calendar,
  MapPin,
  Clock,
  ArrowRight,
  TrendingDown,
  Check,
  UserPlus
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  CarteBiometriqueService,
  PersonnelBiometrique,
  CategoriePersonnel,
  StatutBiometrique,
  TypeSecteur
} from '../../services/carteBiometriqueService';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { AuditLogger } from '../../services/auditLogger';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { GestionIdentiteBiometriqueView } from '../biometrie/GestionIdentiteBiometriqueView';

interface ModuleCarteProfessionnelleBiometriqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleCarteProfessionnelleBiometrique: React.FC<
  ModuleCarteProfessionnelleBiometriqueProps
> = ({ currentUser, activeSubModule, onNavigateToModule }) => {
  const { theme } = useSahelianTheme();

  // Navigation interne par onglets
  const [activeTab, setActiveTab] = useState<
    'GESTION_IDENTITE_BIOMETRIQUE' | 'CARTES_PVC' | 'CONTROLE_EFFECTIFS' | 'REGISTRE_PERSONNEL' | 'AUDIT_POSTES_FANTOMES'
  >('GESTION_IDENTITE_BIOMETRIQUE');

  // État de sélection d'un agent pour la carte PVC
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<string>('PERS-001');
  const [isFaceVerso, setIsFaceVerso] = useState<boolean>(false);

  // Filtres du registre
  const [filterCategorie, setFilterCategorie] = useState<string>('TOUTES');
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [filterSecteur, setFilterSecteur] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Scanner de contrôle
  const [scannerMatriculeInput, setScannerMatriculeInput] = useState<string>('098421/M');
  const [scanResult, setScanResult] = useState<PersonnelBiometrique | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'cpb_enrolement' || activeSubModule === 'cpb_identite') setActiveTab('GESTION_IDENTITE_BIOMETRIQUE');
    else if (activeSubModule === 'cpb_cartes') setActiveTab('CARTES_PVC');
    else if (activeSubModule === 'cpb_controle' || activeSubModule === 'cpb_scanner') setActiveTab('CONTROLE_EFFECTIFS');
    else if (activeSubModule === 'cpb_registre') setActiveTab('REGISTRE_PERSONNEL');
    else if (activeSubModule === 'cpb_audit_fantomes') setActiveTab('AUDIT_POSTES_FANTOMES');
  }, [activeSubModule]);

  // Données dynamiques
  const stats = useMemo(() => CarteBiometriqueService.getStatistiquesControle(), []);

  const personnelsList = useMemo(() => {
    return CarteBiometriqueService.getPersonnels({
      categorie: filterCategorie,
      region: filterRegion,
      statut: filterStatut,
      secteur: filterSecteur,
      recherche: searchQuery
    });
  }, [filterCategorie, filterRegion, filterStatut, filterSecteur, searchQuery]);

  const selectedAgent = useMemo(() => {
    return personnelsList.find((p) => p.id === selectedPersonnelId) || personnelsList[0] || null;
  }, [personnelsList, selectedPersonnelId]);

  // Exécution du scanner de contrôle inopiné
  const handleLaunchScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      const found = CarteBiometriqueService.getPersonnels().find(
        (p) =>
          p.matriculeFonctionPublique.toLowerCase() === scannerMatriculeInput.trim().toLowerCase() ||
          p.numeroCarte.toLowerCase() === scannerMatriculeInput.trim().toLowerCase() ||
          p.codeNID === scannerMatriculeInput.trim()
      );

      setScanResult(found || null);
      setIsScanning(false);
      if (found) {
        showToast(`Contrôle terminé pour l'agent ${found.prenom} ${found.nom}.`);
      } else {
        showToast(`Aucun agent correspondant trouvé dans le Référentiel National Biométrique.`);
      }
    }, 700);
  };

  // Simulation de pointage en direct
  const handlePointageDirect = (agentId: string) => {
    const updated = CarteBiometriqueService.simulerPointage(agentId);
    if (updated) {
      if (scanResult && scanResult.id === agentId) {
        setScanResult({ ...updated });
      }
      showToast(`Pointage biométrique horodaté validé avec succès pour ${updated.prenom} ${updated.nom}.`);
    }
  };

  // Régularisation d'une anomalie
  const handleRegulariserLitige = (agentId: string) => {
    CarteBiometriqueService.regulariserLitige(agentId);
    showToast(`Dossier régularisé et carte certifiée après contrôle contradictoire.`);
  };

  // Export PDF Officiel de la Carte Biométrique
  const handleExportCartePdf = () => {
    if (!selectedAgent) return;

    const columns = [
      { header: 'RUBRIQUE', key: 'cle' },
      { header: 'INFORMATION OFFICIELLE CERTIFIÉE', key: 'valeur' }
    ];

    const data = [
      { cle: 'Numéro de Carte Biométrique', valeur: selectedAgent.numeroCarte },
      { cle: 'Matricule Fonction Publique', valeur: selectedAgent.matriculeFonctionPublique },
      { cle: 'Identifiant Unique National (NID)', valeur: selectedAgent.codeNID },
      { cle: 'Nom & Prénom', valeur: `${selectedAgent.nom} ${selectedAgent.prenom}` },
      { cle: 'Genre & Date de Naissance', valeur: `${selectedAgent.genre === 'M' ? 'Masculin' : 'Féminin'} • Né(e) le ${selectedAgent.dateNaissance} à ${selectedAgent.lieuNaissance}` },
      { cle: 'Corps / Fonction', valeur: selectedAgent.corpsOuFonction },
      { cle: 'Grade & Échelon', valeur: selectedAgent.gradeEchelon },
      { cle: 'Structure d\'Affectation', valeur: selectedAgent.structureRattachement },
      { cle: 'Commune & Région', valeur: `${selectedAgent.commune} • Région de ${selectedAgent.region}` },
      { cle: 'Groupe Sanguin', valeur: selectedAgent.groupeSanguin },
      { cle: 'Puce Sécurisée NFC UID', valeur: selectedAgent.puceNfcUid },
      { cle: 'Qualité Empreinte Digitale', valeur: `NFIQ Niveau ${selectedAgent.qualiteEmpreinteNfiq} / 5 (Conforme ANSI/NIST)` },
      { cle: 'Statut Biométrique', valeur: selectedAgent.statutBiometrique === 'ENROLE_CERTIFIE' ? 'ACTIF - CERTIFIÉ CONFORME' : selectedAgent.statutBiometrique },
      { cle: 'Date de Délivrance & Expiration', valeur: `Délivrée le ${selectedAgent.dateDelivrance} • Valide jusqu'au ${selectedAgent.dateExpiration}` }
    ];

    const metrics = [
      { label: 'Titre Professionnel', value: selectedAgent.categorie.replace(/_/g, ' '), sublabel: selectedAgent.secteur },
      { label: 'Assiduité Constatée', value: `${selectedAgent.pointage.tauxAssiduiteMensuelPct}%`, sublabel: selectedAgent.pointage.statutPresence },
      { label: 'Gabarit Minuties', value: '10 Doigts', sublabel: 'Match-on-Card' },
      { label: 'Scellement Cryptographique', value: 'SHA-256', sublabel: 'Autorité Républicaine MEN' }
    ];

    MinisterialPdfExportService.exportTableToPdf({
      title: `CARTE PROFESSIONNELLE BIOMÉTRIQUE OFFICIELLE (CPB-MEN)`,
      subtitle: `République du Niger • Ministère de l'Éducation Nationale • Titulaire : ${selectedAgent.prenom} ${selectedAgent.nom}`,
      category: 'DIRECTION DES RESSOURCES HUMAINES & INSPECTION GÉNÉRALE DES SERVICES',
      referenceCode: `CPB-CERT-${selectedAgent.numeroCarte}-${Date.now().toString().slice(-4)}`,
      columns,
      data,
      metrics,
      filename: `Carte_Professionnelle_Biometrique_${selectedAgent.nom}_${selectedAgent.prenom}.pdf`
    });

    showToast('Document officiel de certification de carte biométrique exporté en PDF certifié.');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-fade-in text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Barre d'Interconnexion des Modules */}
      {onNavigateToModule && (
        <ModuleInterconnectionBar
          currentModuleId={'ADMIN_PLATEFORME' as any}
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* En-tête Principal de Souveraineté */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-amber-950 p-6 rounded-2xl border border-emerald-800/40 shadow-xl text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                RÉPUBLIQUE DU NIGER • CONTRÔLE RÉGALIEN DE L'EFFECTIF
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Norme ISO/IEC 7810 CR-80 • Puce NFC & QR Code 2D-Doc
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
              <CreditCard className="w-7 h-7 text-emerald-400" />
              Module de Carte Professionnelle Biométrique du MEN (CPB-MEN)
            </h1>

            <p className="text-slate-300 text-xs max-w-3xl mt-1.5">
              Dispositif national d'authentification biométrique et de gestion des identités républicaines pour les personnels
              d'établissements scolaires (directeurs, intendants, techniciens), les Directions et leurs démembrements territoriaux (DREN, DDEN, ICEP),
              et l'ensemble des enseignants du public et du privé afin d'éradiquer les postes fantômes et assainir la solde.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCartePdf}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Télécharger Titre Biométrique PDF</span>
            </button>
          </div>
        </div>

        {/* 4 KPIs de Contrôle & Assainissement */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          <div className="p-3.5 rounded-xl border border-emerald-800/40 bg-slate-900/80">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Effectif National Recensé</span>
              <Users className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">
              103 200 <span className="text-xs font-normal text-slate-400">agents</span>
            </div>
            <span className="text-[11px] text-slate-400">Public, Privé & Démembrements</span>
          </div>

          <div className="p-3.5 rounded-xl border border-emerald-800/40 bg-slate-900/80">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Couverture Biométrique</span>
              <Fingerprint className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {stats.tauxCouvertureBiometriquePct}%
            </div>
            <span className="text-[11px] text-emerald-300">Empreintes 10 doigts & Reconnaissance faciale</span>
          </div>

          <div className="p-3.5 rounded-xl border border-emerald-800/40 bg-slate-900/80">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Postes Fantômes & Litiges</span>
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-black text-rose-400 mt-1">
              {stats.litigesAnomalies} <span className="text-xs font-normal text-slate-400">détectés</span>
            </div>
            <span className="text-[11px] text-rose-300">Économie Trésor : {(stats.economieTotaleFcfa / 1000000).toFixed(1)} M FCFA/an</span>
          </div>

          <div className="p-3.5 rounded-xl border border-emerald-800/40 bg-slate-900/80">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Assiduité Moyenne en Poste</span>
              <Clock className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-blue-400 mt-1">
              {stats.assiduiteMoyenne}%
            </div>
            <span className="text-[11px] text-slate-400">Pointage biométrique terminal fixe/mobile</span>
          </div>
        </div>
      </div>

      {/* Barre d'Onglets Principaux */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('GESTION_IDENTITE_BIOMETRIQUE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer ${
            activeTab === 'GESTION_IDENTITE_BIOMETRIQUE'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserPlus className="w-4 h-4 text-emerald-600" />
          <span>1. Gestion Identité Biométrique (Enrôlement & Badges)</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-100 text-emerald-800 font-black">
            Caméra HD
          </span>
        </button>

        <button
          onClick={() => setActiveTab('CARTES_PVC')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer ${
            activeTab === 'CARTES_PVC'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4 text-emerald-600" />
          <span>2. Rendu Visuel Badge PVC Recto/Verso (ISO CR-80)</span>
        </button>

        <button
          onClick={() => setActiveTab('CONTROLE_EFFECTIFS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer ${
            activeTab === 'CONTROLE_EFFECTIFS'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Fingerprint className="w-4 h-4 text-blue-600" />
          <span>3. Scanner de Terrain & Contrôle Inopiné (IGS / DREN)</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-blue-100 text-blue-800 font-black">
            Anti-Fraude
          </span>
        </button>

        <button
          onClick={() => setActiveTab('REGISTRE_PERSONNEL')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer ${
            activeTab === 'REGISTRE_PERSONNEL'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4 text-slate-600" />
          <span>4. Registre National des Effectifs Enrôlés ({personnelsList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('AUDIT_POSTES_FANTOMES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer ${
            activeTab === 'AUDIT_POSTES_FANTOMES'
              ? 'border-red-600 text-red-700 bg-red-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>5. Assainissement Fichier & Éradication Postes Fantômes</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-red-100 text-red-800 font-black">
            {stats.litigesAnomalies} Cas
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ONGLET 1 : SOUS-MODULE GESTION IDENTITE BIOMETRIQUE (ENRÔLEMENT & CAMÉRA)  */}
      {/* ========================================================================= */}
      {activeTab === 'GESTION_IDENTITE_BIOMETRIQUE' && (
        <GestionIdentiteBiometriqueView
          currentUser={currentUser}
          onEnrolementComplete={(agent) => {
            setSelectedPersonnelId(agent.id);
            showToast(`Agent ${agent.nom} ${agent.prenom} enrôlé avec succès ! Titre biométrique ${agent.numeroCarte} généré.`);
          }}
          onSelectAgentForPvc={(agentId) => {
            setSelectedPersonnelId(agentId);
            setActiveTab('CARTES_PVC');
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* ONGLET 2 : RENDU BADGE PVC RECTO / VERSO HAUTE FIDELITE                   */}
      {/* ========================================================================= */}
      {activeTab === 'CARTES_PVC' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Visualisation de la Carte PVC Recto/Verso (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
                    <CreditCard className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">
                      Rendu Officiel de la Carte Professionnelle Biométrique PVC
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      Format standardisé ISO 7810 ID-1 • Puce NFC & Signature Cryptographique SHA-256
                    </span>
                  </div>
                </div>

                {/* Bouton de basculement Recto <-> Verso */}
                <button
                  onClick={() => setIsFaceVerso(!isFaceVerso)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Basculer vers {isFaceVerso ? 'Recto' : 'Verso'}</span>
                </button>
              </div>

              {/* Rendu Physique de la Carte PVC */}
              {selectedAgent ? (
                <div className="flex justify-center p-4 bg-slate-100 rounded-2xl border border-slate-200">
                  {!isFaceVerso ? (
                    /* ================= RECTO ================= */
                    <div
                      className="w-full max-w-[500px] h-[310px] rounded-2xl p-4 relative shadow-2xl overflow-hidden flex flex-col justify-between text-slate-900 border border-amber-300"
                      style={{
                        background: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 50%, #f0fdf4 100%)',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.2)'
                      }}
                    >
                      {/* Bandeau supérieur Tricolore du Niger (Orange, Blanc, Vert) */}
                      <div className="absolute top-0 left-0 right-0 h-3 flex">
                        <div className="w-1/3 bg-[#e05a00]"></div>
                        <div className="w-1/3 bg-white"></div>
                        <div className="w-1/3 bg-[#0d8a41]"></div>
                      </div>

                      {/* Filigrane d'Armoiries en arrière-plan */}
                      <div className="absolute right-6 top-16 opacity-10 pointer-events-none">
                        <ShieldCheck className="w-48 h-48 text-emerald-950" />
                      </div>

                      {/* En-tête de la Carte */}
                      <div className="pt-2 flex items-start justify-between border-b border-amber-200/60 pb-2">
                        <div className="flex items-center gap-2">
                          {/* Emblème / Armoiries stylisées du Niger */}
                          <div className="w-8 h-8 rounded-full bg-emerald-800 text-white flex items-center justify-center font-black text-xs shadow-xs border border-amber-400">
                            MEN
                          </div>
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-wider text-slate-800 leading-tight">
                              RÉPUBLIQUE DU NIGER
                            </div>
                            <div className="text-[8.5px] font-bold text-emerald-800 uppercase tracking-tight">
                              MINISTÈRE DE L'ÉDUCATION NATIONALE
                            </div>
                            <div className="text-[7.5px] text-slate-500 italic">
                              CARTE PROFESSIONNELLE BIOMÉTRIQUE D'AGENT
                            </div>
                          </div>
                        </div>

                        {/* Puce RFID / Contact & Catégorie */}
                        <div className="flex flex-col items-end">
                          <span className="flex items-center gap-1 text-[9px] font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                            <Wifi className="w-2.5 h-2.5 text-amber-700" />
                            NFC SECURE
                          </span>
                          <span className="text-[8px] font-black uppercase text-emerald-800 mt-1">
                            {selectedAgent.secteur === 'PUBLIC_ETAT'
                              ? 'FONCTION PUBLIQUE'
                              : selectedAgent.secteur === 'CONTRACTUEL_ETAT'
                              ? 'CONTRACTUEL ÉTAT'
                              : 'ENSEIGNEMENT PRIVÉ'}
                          </span>
                        </div>
                      </div>

                      {/* Corps de la Carte : Photo + Identité */}
                      <div className="grid grid-cols-12 gap-3 my-auto items-center">
                        {/* Photo sécurisée ISO */}
                        <div className="col-span-4 flex flex-col items-center">
                          <div className="relative w-24 h-28 rounded-xl overflow-hidden border-2 border-emerald-700 shadow-md bg-slate-200">
                            <img
                              src={selectedAgent.photoUrl}
                              alt={selectedAgent.nom}
                              className="w-full h-full object-cover"
                            />
                            {/* Hologramme républicain miniature */}
                            <div className="absolute bottom-1 right-1 bg-amber-400/80 text-amber-950 p-0.5 rounded-full text-[8px]">
                              <Sparkles className="w-2.5 h-2.5" />
                            </div>
                          </div>
                          <span className="text-[8px] font-mono text-slate-500 mt-1">
                            {selectedAgent.matriculeFonctionPublique}
                          </span>
                        </div>

                        {/* Informations Textuelles */}
                        <div className="col-span-8 space-y-1 text-left">
                          <div>
                            <span className="text-[8px] uppercase font-bold text-slate-400 block">Nom & Prénoms :</span>
                            <span className="text-sm font-black text-slate-900 uppercase">
                              {selectedAgent.nom} {selectedAgent.prenom}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-1 text-[9px]">
                            <div>
                              <span className="text-[7.5px] uppercase font-bold text-slate-400 block">Fonction / Corps :</span>
                              <span className="font-bold text-emerald-900 truncate block">
                                {selectedAgent.corpsOuFonction}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] uppercase font-bold text-slate-400 block">Grade / Échelon :</span>
                              <span className="font-medium text-slate-800 truncate block">
                                {selectedAgent.gradeEchelon}
                              </span>
                            </div>
                          </div>

                          <div className="text-[9px]">
                            <span className="text-[7.5px] uppercase font-bold text-slate-400 block">Affectation Réelle :</span>
                            <span className="font-black text-slate-900 truncate block">
                              {selectedAgent.structureRattachement}
                            </span>
                            <span className="text-[8px] text-slate-500">
                              {selectedAgent.commune} • Région {selectedAgent.region}
                            </span>
                          </div>

                          <div className="flex items-center gap-4 text-[8.5px] pt-1">
                            <div>
                              <span className="text-[7px] uppercase font-bold text-slate-400 block">Groupe :</span>
                              <span className="font-bold text-red-600 bg-red-50 px-1.5 py-0.2 rounded border border-red-200">
                                {selectedAgent.groupeSanguin}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7px] uppercase font-bold text-slate-400 block">Expire le :</span>
                              <span className="font-bold text-slate-800">{selectedAgent.dateExpiration}</span>
                            </div>
                            <div>
                              <span className="text-[7px] uppercase font-bold text-slate-400 block">NID Unique :</span>
                              <span className="font-mono text-slate-700">{selectedAgent.codeNID}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bas de Carte : Puce NFC UID & Sceau de la République */}
                      <div className="border-t border-slate-200 pt-1.5 flex items-center justify-between text-[8px] text-slate-500 font-mono">
                        <div className="flex items-center gap-1.5">
                          <Lock className="w-2.5 h-2.5 text-emerald-700" />
                          <span>UID: {selectedAgent.puceNfcUid}</span>
                        </div>
                        <span className="font-bold text-slate-700">{selectedAgent.numeroCarte}</span>
                        <span className="text-emerald-700 font-bold uppercase">Sceau de l'État</span>
                      </div>
                    </div>
                  ) : (
                    /* ================= VERSO ================= */
                    <div
                      className="w-full max-w-[500px] h-[310px] rounded-2xl p-4 relative shadow-2xl overflow-hidden flex flex-col justify-between text-slate-900 border border-slate-300"
                      style={{
                        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.2)'
                      }}
                    >
                      {/* Bandeau magnétique supérieur */}
                      <div className="w-full h-8 bg-slate-900 rounded-md -mx-4 -mt-2 mb-2"></div>

                      <div className="grid grid-cols-12 gap-3 items-center">
                        {/* QR Code 2D-Doc Scellé */}
                        <div className="col-span-4 flex flex-col items-center bg-white p-2 rounded-xl border border-slate-300 shadow-xs">
                          <div className="w-20 h-20 bg-slate-900 flex items-center justify-center text-white rounded-lg p-1.5">
                            <QrCode className="w-full h-full text-white" />
                          </div>
                          <span className="text-[7px] font-mono text-slate-600 mt-1 uppercase font-bold">
                            2D-Doc SHA-256
                          </span>
                          <span className="text-[6.5px] text-emerald-700 font-bold">Scellé par le MEN</span>
                        </div>

                        {/* Mentions Réglementaires & Empreinte */}
                        <div className="col-span-8 text-left space-y-1.5 text-[8.5px]">
                          <div className="bg-amber-50 p-2 rounded-lg border border-amber-200 text-amber-900 text-[8px] leading-tight">
                            <strong>Propriété exclusive de l'État du Niger :</strong> Cette carte est strictement personnelle
                            et incessible. Elle atteste de l'appartenance de son titulaire au système éducatif national.
                            En cas de perte ou trouvaille, retourner à la DREN la plus proche ou au Commissariat.
                          </div>

                          <div className="flex items-center justify-between text-[8px] pt-1">
                            <div>
                              <span className="text-slate-400 block">Qualité Biométrique :</span>
                              <span className="font-bold text-slate-800">
                                ANSI/NIST Minuties (NFIQ {selectedAgent.qualiteEmpreinteNfiq}/5)
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-emerald-700 font-bold">
                              <Fingerprint className="w-4 h-4" />
                              <span>10 Doigts Enrôlés</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-slate-300 pt-1 text-[8px]">
                            <span>Délivré par le Secrétariat Général :</span>
                            <span className="font-black italic text-slate-900">Signé Numériquement</span>
                          </div>
                        </div>
                      </div>

                      {/* Zone de Lecture Optique MRZ (Machine Readable Zone) */}
                      <div className="bg-white p-1.5 rounded-lg border border-slate-300 font-mono text-[9px] tracking-widest text-slate-800 leading-tight text-center select-all">
                        <div>{selectedAgent.mrzLigne1}</div>
                        <div>{selectedAgent.mrzLigne2}</div>
                        <div>{selectedAgent.mrzLigne3}</div>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}

              {/* Sélecteur Rapide d'Agent pour Visualisation */}
              <div className="space-y-1.5 pt-2">
                <span className="text-xs font-bold text-slate-700 block">
                  Changer d'Agent pour Prévisualiser son Titre Biométrique :
                </span>
                <div className="flex flex-wrap gap-2 pb-2">
                  {personnelsList.slice(0, 8).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPersonnelId(p.id)}
                      className={`px-3 py-2 rounded-xl text-left border transition shrink-0 cursor-pointer ${
                        p.id === selectedPersonnelId
                          ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-900 truncate">
                        {p.nom} {p.prenom}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">{p.matriculeFonctionPublique}</div>
                      <div className="text-[9px] text-emerald-700 font-medium truncate">{p.corpsOuFonction}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Volet Latéral : Données d'Enrôlement & Pointage Assiduité (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {selectedAgent && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                      {selectedAgent.numeroCarte}
                    </span>
                    <h3 className="text-base font-black text-slate-900 mt-1">
                      {selectedAgent.prenom} {selectedAgent.nom}
                    </h3>
                    <p className="text-xs text-slate-500">{selectedAgent.corpsOuFonction}</p>
                  </div>

                  {selectedAgent.statutBiometrique === 'ENROLE_CERTIFIE' ? (
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-lg border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      CERTIFIÉ MDM
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-red-100 text-red-800 text-[10px] font-black rounded-lg border border-red-200 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                      LITIGE / SUSPENDU
                    </span>
                  )}
                </div>

                {/* Métriques d'Assiduité Biométrique */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">Taux d'Assiduité Mensuel Réel</span>
                    <span className="font-black text-emerald-600">
                      {selectedAgent.pointage.tauxAssiduiteMensuelPct}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${selectedAgent.pointage.tauxAssiduiteMensuelPct}%` }}
                    ></div>
                  </div>

                  <div className="text-[11px] text-slate-600 space-y-1 pt-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Dernier Pointage :</span>
                      <strong className="text-slate-800">{selectedAgent.pointage.dateHeureDernierPointage}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Borne / Terminal :</span>
                      <span className="font-medium text-slate-700 truncate max-w-[200px]">
                        {selectedAgent.pointage.terminalUtilise}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Statut Présence :</span>
                      <span
                        className={`font-bold ${
                          selectedAgent.pointage.statutPresence === 'EN_POSTE_EFFECTIF'
                            ? 'text-emerald-700'
                            : 'text-red-600'
                        }`}
                      >
                        {selectedAgent.pointage.statutPresence.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Détails Sécurité Biométrique */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Gabarit Empreinte</span>
                    <span className="font-bold text-slate-900">ANSI/NIST 10D</span>
                    <span className="text-[10px] text-emerald-600 block">NFIQ Niveau {selectedAgent.qualiteEmpreinteNfiq}</span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Visage 3D ISO</span>
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Reconnaissance OK
                    </span>
                    <span className="text-[10px] text-slate-400 block">Score 99.4%</span>
                  </div>
                </div>

                {/* Actions directes */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <button
                    onClick={() => handlePointageDirect(selectedAgent.id)}
                    className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                  >
                    <Clock className="w-4 h-4" />
                    <span>Simuler Pointage Biométrique en Direct</span>
                  </button>

                  <button
                    onClick={handleExportCartePdf}
                    className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>Imprimer Fiche Individuelle de Contrôle</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ONGLET 2 : SCANNER DE TERRAIN & CONTROLE INOPINE (IGS / DREN)             */}
      {/* ========================================================================= */}
      {activeTab === 'CONTROLE_EFFECTIFS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Outil de Scan Virtuel (6 Cols) */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="p-2 bg-blue-100 text-blue-800 rounded-xl">
                <Fingerprint className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Terminal de Contrôle Inopiné & Match-on-Card Mobile
                </h3>
                <p className="text-xs text-slate-500">
                  Utilisé par l'Inspection Générale des Services (IGS) et les DREN lors des missions de vérification inopinée
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
              <label className="text-xs font-bold uppercase text-slate-700 dark:text-slate-300 block">
                Saisir ou Scanner Matricule / NID / Numéro de Carte :
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ex: 098421/M, 071420/A, 184920/Z..."
                  value={scannerMatriculeInput}
                  onChange={(e) => setScannerMatriculeInput(e.target.value)}
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleLaunchScan}
                  disabled={isScanning}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  {isScanning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Fingerprint className="w-4 h-4" />}
                  <span>{isScanning ? 'Scan...' : 'Scanner'}</span>
                </button>
              </div>

              {/* Sélection rapide de cas de test */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-[11px] flex-wrap">
                <span className="text-slate-600 dark:text-slate-400">Exemples de test :</span>
                <button
                  type="button"
                  onClick={() => setScannerMatriculeInput('098421/M')}
                  className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-slate-800 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-400 font-mono font-semibold cursor-pointer"
                >
                  098421/M (Proviseur Valide)
                </button>
                <button
                  type="button"
                  onClick={() => setScannerMatriculeInput('184920/Z')}
                  className="px-2 py-0.5 rounded bg-rose-50 dark:bg-slate-800 hover:bg-rose-100 border border-rose-200 dark:border-rose-700 text-rose-800 dark:text-red-400 font-mono font-semibold cursor-pointer"
                >
                  184920/Z (Poste Fantôme)
                </button>
                <button
                  type="button"
                  onClick={() => setScannerMatriculeInput('192014/X')}
                  className="px-2 py-0.5 rounded bg-amber-50 dark:bg-slate-800 hover:bg-amber-100 border border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-400 font-mono font-semibold cursor-pointer"
                >
                  192014/X (Doublon Solde)
                </button>
              </div>
            </div>

            {/* Consignes IGS */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
              <span className="font-bold text-slate-800 block">Protocole de Contrôle Régalien :</span>
              <p className="text-[11px]">
                1. Demander le badge physique CPB-MEN et poser le doigt sur le lecteur d'empreinte optique.
              </p>
              <p className="text-[11px]">
                2. Vérifier que la photo affichée à l'écran correspond physiquement à l'agent en poste.
              </p>
              <p className="text-[11px]">
                3. Constater l'adéquation entre l'école réelle et la structure d'affectation officielle.
              </p>
            </div>
          </div>

          {/* Résultat du Scan en Direct (6 Cols) */}
          <div className="lg:col-span-6">
            {scanResult ? (
              <div
                className={`bg-white rounded-2xl border p-5 shadow-xs space-y-4 ${
                  scanResult.statutBiometrique === 'LITIGE_ANOMALIE'
                    ? 'border-red-400 bg-red-50/20'
                    : 'border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400">{scanResult.numeroCarte}</span>
                    <h3 className="text-base font-black text-slate-900">
                      {scanResult.nom} {scanResult.prenom}
                    </h3>
                  </div>

                  {scanResult.statutBiometrique === 'LITIGE_ANOMALIE' ? (
                    <span className="px-3 py-1 bg-red-600 text-white rounded-lg text-xs font-black flex items-center gap-1.5 animate-pulse">
                      <AlertTriangle className="w-4 h-4" />
                      ALERTE FRAUDE DÉTECTÉE
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      AGENT AUTHENTIFIÉ
                    </span>
                  )}
                </div>

                {scanResult.alerteControle && (
                  <div className="p-3 bg-red-100 border border-red-300 text-red-900 rounded-xl text-xs font-bold flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{scanResult.alerteControle}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Fonction :</span>
                    <span className="font-bold text-slate-900">{scanResult.corpsOuFonction}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Matricule :</span>
                    <span className="font-mono font-bold text-slate-900">{scanResult.matriculeFonctionPublique}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Affectation Théorique :</span>
                    <span className="font-bold text-slate-800">{scanResult.structureRattachement}</span>
                    <span className="text-[10px] text-slate-500 block">Commune de {scanResult.commune}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Dernier Pointage :</span>
                    <span className="font-bold text-blue-700">{scanResult.pointage.dateHeureDernierPointage}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handlePointageDirect(scanResult.id)}
                    className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Valider Présence Physique</span>
                  </button>

                  {scanResult.statutBiometrique === 'LITIGE_ANOMALIE' ? (
                    <button
                      onClick={() => handleRegulariserLitige(scanResult.id)}
                      className="py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <span>Régulariser Dossier</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => CarteBiometriqueService.revoquerCarte(scanResult.id, 'Constat d\'irrégularité inopiné')}
                      className="py-2 px-3 bg-red-100 hover:bg-red-200 text-red-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Suspendre Titre</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
                <Fingerprint className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <p className="font-bold text-slate-600">En attente d'un scan ou d'une recherche</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Saisissez un matricule ou lancez la vérification d'empreinte pour afficher le diagnostic.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ONGLET 3 : REGISTRE GENERAL DES EFFECTIFS ENROLES                         */}
      {/* ========================================================================= */}
      {activeTab === 'REGISTRE_PERSONNEL' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-black text-slate-900">
                Annuaire & Registre National des Personnels Enrôlés au MEN
              </h3>
              <p className="text-xs text-slate-500">
                Croisement continu avec la Fonction Publique, la Direction de la Solde et le MDM des Établissements
              </p>
            </div>
            <span className="px-3 py-1 bg-slate-100 text-slate-700 font-bold rounded-lg text-xs">
              {personnelsList.length} Personnels filtrés
            </span>
          </div>

          {/* Filtres multi-critères */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Catégorie :</label>
              <select
                value={filterCategorie}
                onChange={(e) => setFilterCategorie(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium"
              >
                <option value="TOUTES">Toutes les Catégories</option>
                <option value="ETABLISSEMENT_ADMIN_TECH">Établissements (Admin & Tech)</option>
                <option value="DIRECTIONS_DEMEMBREMENTS">Directions & Démembrements (DREN/ICEP)</option>
                <option value="ENSEIGNANT_PUBLIC">Enseignants du Public</option>
                <option value="ENSEIGNANT_PRIVE">Enseignants du Privé</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Région :</label>
              <select
                value={filterRegion}
                onChange={(e) => setFilterRegion(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium"
              >
                <option value="TOUTES">Toutes les Régions</option>
                <option value="Niamey">Niamey</option>
                <option value="Maradi">Maradi</option>
                <option value="Zinder">Zinder</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Dosso">Dosso</option>
                <option value="Diffa">Diffa</option>
                <option value="Agadez">Agadez</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Statut Biométrique :</label>
              <select
                value={filterStatut}
                onChange={(e) => setFilterStatut(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium"
              >
                <option value="TOUS">Tous les Statuts</option>
                <option value="ENROLE_CERTIFIE">Enrôlé & Certifié</option>
                <option value="LITIGE_ANOMALIE">Litige / Poste Fantôme</option>
                <option value="SUSPENDU_REVOQUE">Suspendu / Révoqué</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Secteur :</label>
              <select
                value={filterSecteur}
                onChange={(e) => setFilterSecteur(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium"
              >
                <option value="TOUS">Tous Secteurs</option>
                <option value="PUBLIC_ETAT">Fonction Publique d'État</option>
                <option value="CONTRACTUEL_ETAT">Contractuels de l'État</option>
                <option value="PRIVE_AUTORISE">Enseignement Privé Autorisé</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Recherche :</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Nom, matricule, école..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Tableau des personnels */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px]">
                  <th className="p-3">Agent & Identité</th>
                  <th className="p-3">Matricule & NID</th>
                  <th className="p-3">Catégorie & Corps</th>
                  <th className="p-3">Affectation & Région</th>
                  <th className="p-3">Statut Biométrique</th>
                  <th className="p-3">Assiduité</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {personnelsList.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition">
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.photoUrl}
                          alt={p.nom}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block">
                            {p.nom} {p.prenom}
                          </span>
                          <span className="text-[10px] text-slate-400">{p.numeroCarte}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3 font-mono">
                      <div className="font-bold text-slate-800">{p.matriculeFonctionPublique}</div>
                      <div className="text-[10px] text-slate-400">{p.codeNID}</div>
                    </td>

                    <td className="p-3">
                      <div className="font-bold text-slate-800">{p.corpsOuFonction}</div>
                      <span className="text-[10px] text-slate-500">{p.gradeEchelon}</span>
                    </td>

                    <td className="p-3">
                      <div className="font-bold text-slate-800">{p.structureRattachement}</div>
                      <div className="text-[10px] text-slate-500">
                        {p.commune} ({p.region})
                      </div>
                    </td>

                    <td className="p-3">
                      {p.statutBiometrique === 'ENROLE_CERTIFIE' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Certifié
                        </span>
                      ) : p.statutBiometrique === 'LITIGE_ANOMALIE' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-100 text-red-800 border border-red-200">
                          Poste Fantôme
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-700">
                          Suspendu
                        </span>
                      )}
                    </td>

                    <td className="p-3 font-mono font-bold text-emerald-700">
                      {p.pointage.tauxAssiduiteMensuelPct}%
                    </td>

                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedPersonnelId(p.id);
                          setActiveTab('CARTES_PVC');
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition cursor-pointer"
                      >
                        Voir Badge
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ONGLET 4 : ASSAINISSEMENT FICHIER & POSTES FANTOMES                       */}
      {/* ========================================================================= */}
      {activeTab === 'AUDIT_POSTES_FANTOMES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-red-100 text-red-800 rounded-xl">
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Assainissement du Fichier de la Solde & Détection des Postes Fantômes
                </h3>
                <p className="text-xs text-slate-500">
                  Résultat du croisement contradictoire entre les données de pointage biométrique, le MDM et les fichiers de paie
                </p>
              </div>
            </div>

            <span className="px-3 py-1 bg-red-100 text-red-800 rounded-xl font-bold text-xs">
              Économies Détectées : {(stats.economieTotaleFcfa / 1000000).toFixed(2)} Millions FCFA / An
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CarteBiometriqueService.getPersonnels({ statut: 'LITIGE_ANOMALIE' }).map((litige) => (
              <div
                key={litige.id}
                className="p-4 rounded-xl border border-red-300 bg-red-50/40 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={litige.photoUrl}
                      alt={litige.nom}
                      className="w-10 h-10 rounded-full object-cover border-2 border-red-400"
                    />
                    <div>
                      <h4 className="font-black text-sm text-slate-900">
                        {litige.nom} {litige.prenom}
                      </h4>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Matricule: {litige.matriculeFonctionPublique}
                      </span>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-600 text-white">
                    SUSPICION FRAUDE
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-red-200 text-xs text-red-950 font-medium">
                  {litige.alerteControle}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Structure Théorique :</span>
                    <span className="font-bold text-slate-800">{litige.structureRattachement}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Impact Solde Annuel :</span>
                    <span className="font-mono font-black text-red-600">
                      {litige.economiePotentielleFcfa?.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 pt-1 border-t border-red-200/60">
                  <button
                    onClick={() => handleRegulariserLitige(litige.id)}
                    className="flex-1 py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    Auditer / Régulariser
                  </button>

                  <button
                    onClick={() => CarteBiometriqueService.revoquerCarte(litige.id, 'Radiation suite constat de poste fantôme')}
                    className="py-1.5 px-3 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    Confirmer Radiation & Blocage Solde
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
